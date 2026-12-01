import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock3,
  FileText,
  LogOut,
  Shield,
  Save,
  ShieldCheck,
  BadgeCheck,
  BadgeX,
  Download,
  MailCheck,
  CalendarClock,
  Video,
  ExternalLink,
  Bell,
  Target,
  TrendingUp,
  PieChart,
  Award,
  ChevronDown,
} from "lucide-react";
import {
  apiRequest,
  signOut,
  getCachedUser,
  setCachedUser,
  setAccessToken,
  getAccessToken,
  getVerifiedAuthSession,
  API_BASE,
} from "../services/api.js";
import { connectLiveUpdates } from "../services/socket.js";
import NotificationBell from "../components/NotificationBell.jsx";
import "../styles/pages/DashboardPage.css";

const getOfferCountdown = (endAt, now) => {
  const remaining = Math.max(0, new Date(endAt).getTime() - now);
  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: remaining <= 0 };
};

const formatOfferCountdown = countdown => {
  if (countdown.days > 0) {
    return `${countdown.days} ${countdown.days === 1 ? "day" : "days"} ${countdown.hours} ${countdown.hours === 1 ? "hour" : "hours"}`;
  }
  return `${String(countdown.hours).padStart(2, "0")}:${String(countdown.minutes).padStart(2, "0")}:${String(countdown.seconds).padStart(2, "0")}`;
};

export default function DashboardPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cachedUser = getCachedUser();
  const [announcements,setAnnouncements]=useState([]),
    [data, setData] = useState(null),
    [plans, setPlans] = useState([]),
    [activeOffers,setActiveOffers]=useState([]),
    [plansLoading, setPlansLoading] = useState(true),
    [plansError, setPlansError] = useState(""),
    [error, setError] = useState("");
  const [offerClock, setOfferClock] = useState(() => Date.now());
  const [user, setUser] = useState(cachedUser),
    [profile, setProfile] = useState({
      fullName: cachedUser?.fullName || cachedUser?.name || "",
      email: cachedUser?.email || "",
      mobile: cachedUser?.mobile || "",
    });
  const [downloadingReceiptId, setDownloadingReceiptId] = useState("");
  const [profileImage, setProfileImage] = useState(
      cachedUser?.profileImage || "",
    ),
    [imageFile, setImageFile] = useState(null),
    [profileMessage, setProfileMessage] = useState(""),
    [profileError, setProfileError] = useState(""),
    [savingProfile, setSavingProfile] = useState(false),
    [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false),
    [deleteConfirmation, setDeleteConfirmation] = useState(""),
    [deletingAccount, setDeletingAccount] = useState(false),
    [deleteError, setDeleteError] = useState("");
  const [activeAccountView, setActiveAccountView] = useState("overview");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [liveSessions, setLiveSessions] = useState([]);
  const [verificationNotice, setVerificationNotice] = useState("");
  const [sendingVerification, setSendingVerification] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    let mounted = true;
    const loadSessions = () => apiRequest("/api/student/live-sessions").then(r => { if (mounted) setLiveSessions((r.data || r).sessions || []); }).catch(() => {});
    loadSessions();
    const socket = connectLiveUpdates();
    if (socket) socket.on("live-sessions:updated", loadSessions);
    return () => { mounted = false; if (socket) { socket.off("live-sessions:updated", loadSessions); socket.disconnect(); } };
  }, []);
  useEffect(() => {
    apiRequest("/api/student/announcements").then(r=>setAnnouncements((r.data||r).announcements||[])).catch(()=>{});
    apiRequest("/api/student/dashboard")
      .then((d) => {
        const dashboard = d.data || d;
        setData(dashboard);
        const account = dashboard.user;
        if (account) {
          setUser((current) => ({
            ...current,
            ...account,
            name: account.fullName || account.name,
          }));
          setProfile({
            fullName: account.fullName || account.name || "",
            email: account.email || "",
            mobile: account.mobile || "",
          });
          setProfileImage(account.profileImage || "");
        }
      })
      .catch((e) => setError(e.message));
    apiRequest("/api/subscriptions/plans")
      .then((response) => {
        setPlans((response.data || response).plans || []);
      })
      .catch((e) => setPlansError(e.message))
      .finally(() => setPlansLoading(false));
    apiRequest('/api/subscriptions/offers').then(response=>setActiveOffers((response.data||response).offers||[])).catch(()=>setActiveOffers([]));
  }, []);
  useEffect(() => {
    if (!activeOffers.length) return undefined;
    const timer = window.setInterval(() => setOfferClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeOffers]);
  useEffect(() => {
    if (location.hash !== "#membership-plans") return undefined;
    let frameId;
    const scrollToPlans = () => {
      const section = document.getElementById("membership-plans");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        frameId = window.requestAnimationFrame(scrollToPlans);
      }
    };
    frameId = window.requestAnimationFrame(scrollToPlans);
    return () => window.cancelAnimationFrame(frameId);
  }, [location.hash]);
  useEffect(
    () => () => {
      if (profileImage.startsWith("blob:")) URL.revokeObjectURL(profileImage);
    },
    [profileImage],
  );
  const updateProfileField = (event) =>
    setProfile((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  const chooseProfileImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setProfileImage(URL.createObjectURL(file));
    setProfileMessage("");
    setProfileError("");
  };
  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileMessage("");
    setProfileError("");
    try {
      const formData = new FormData();
      formData.append("fullName", profile.fullName);
      formData.append("email", profile.email);
      formData.append("mobile", profile.mobile);
      if (imageFile) formData.append("profileImage", imageFile);
      const response = await apiRequest("/api/student/profile", {
        method: "PATCH",
        body: formData,
      });
      const updated = response.data.user;
      setUser((current) => ({
        ...current,
        ...updated,
        name: updated.fullName,
      }));
      setCachedUser({ ...user, ...updated, name: updated.fullName });
      setData((current) => ({
        ...current,
        user: { ...current.user, ...updated, name: updated.fullName },
      }));
      setProfile({
        fullName: updated.fullName,
        email: updated.email,
        mobile: updated.mobile || "",
      });
      setProfileImage(updated.profileImage || "");
      setImageFile(null);
      setProfileMessage(response.message || "Profile updated successfully.");
    } catch (e) {
      setProfileError(e.message);
    } finally {
      setSavingProfile(false);
    }
  };
  const resendVerification = async () => {
    setSendingVerification(true); setVerificationNotice("");
    try {
      const response = await apiRequest('/api/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email: profile.email }) });
      setVerificationNotice(response.message || 'If your email is unverified, a verification link has been sent.');
    } catch (e) { setVerificationNotice(e.message); }
    finally { setSendingVerification(false); }
  };
  const deleteAccount = async (event) => {
    event.preventDefault();
    setDeletingAccount(true);
    setDeleteError("");
    try {
      await apiRequest("/api/student/account", {
        method: "DELETE",
        body: JSON.stringify({ confirmation: deleteConfirmation }),
      });
      setAccessToken("");
      setCachedUser(null);
      navigate("/", { replace: true });
    } catch (e) {
      setDeleteError(e.message);
    } finally {
      setDeletingAccount(false);
    }
  };
  const initials = (profile.fullName || user?.name || "Student")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const logout = async () => {
    await signOut();
    navigate("/");
  };
  const downloadBillPdf = async (paymentId) => {
    setDownloadingReceiptId(paymentId);
    setError("");
    try {
      const session = await getVerifiedAuthSession();
      const token = session?.accessToken || getAccessToken();
      const response = await fetch(`${API_BASE}/api/payments/${paymentId}/receipt`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
      });
      if (!response.ok) {
        let errMsg = "Could not download receipt.";
        try {
          const json = await response.json();
          if (json.message) errMsg = json.message;
        } catch {}
        throw new Error(errMsg);
      }
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("pdf")) {
        throw new Error("The server did not return a valid PDF.");
      }
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `TBLTH-receipt-${paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
    } catch (e) {
      setError(e.message || "Could not download receipt.");
    } finally {
      setDownloadingReceiptId("");
    }
  };
  const completedProgress = data?.progress?.filter(item => item.completed)?.length || 0;
  const watchedLectureCount = data?.progress?.filter(item => item.completed)?.length || 0;
  const totalWatchedSeconds = data?.progress?.reduce((sum, item) => sum + Number(item.seconds || 0), 0) || 0;
  const watchedMinutes = Math.floor(totalWatchedSeconds / 60);
  const watchHours = Math.floor(watchedMinutes / 60);
  const watchRemainderMinutes = watchedMinutes % 60;
  const membershipCourses = data?.accessibleCourses || [];
  const courseCount = membershipCourses.length;
  const courseProgress = courseCount
    ? Math.round(membershipCourses.reduce((sum, c) => sum + (c.progressPercentage || 0), 0) / courseCount)
    : 0;
  const activeDaysRemaining = data?.subscription?.endDate
    ? Math.max(0, Math.ceil((new Date(data.subscription.endDate).getTime() - Date.now()) / 86400000))
    : 0;
  const subscriptionPlanName = data?.subscription?.plan?.name || "No active plan";
  const weeklyActivity = Array.isArray(data?.weeklyActivity) ? data.weeklyActivity : [];
  const maxWeeklySeconds = Math.max(60, ...weeklyActivity.map(d => Number(d.seconds || 0)));
  return (
    <div className="account-page">
      <aside className={`account-sidebar${mobileMenuOpen ? " mobile-menu-open" : ""}`}>
        <Link to="/" className="account-logo">
          <span className="account-logo-mark"><img src="/logo.png" alt="" /></span>
          <span className="account-logo-copy">TRADE BE LIKE <b>TROJAN HORSE</b><small>TRADING ACADEMY</small></span>
        </Link>
        <button
          type="button"
          className="account-mobile-menu-toggle"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(open => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="account-nav-label">STUDENT SPACE</div>
        <Link className={`account-nav-item${activeAccountView === "overview" ? " active" : ""}`} to="/dashboard" onClick={() => { setActiveAccountView("overview"); setMobileMenuOpen(false); }}>
          <PieChart size={16} /> My dashboard
        </Link>
        <Link className="account-nav-item" to="#student-activity" onClick={(event) => { event.preventDefault(); setMobileMenuOpen(false); document.getElementById("student-activity")?.scrollIntoView({ behavior: "smooth" }); }}>
          <TrendingUp size={16} /> Student activity
        </Link>
        <Link className="account-nav-item" to="/lectures" onClick={() => setMobileMenuOpen(false)}>
          <BookOpen size={16} /> Lecture library
        </Link>
        <Link className="account-nav-item" to="#upcoming-live-classes" onClick={(event) => { event.preventDefault(); setMobileMenuOpen(false); document.getElementById("upcoming-live-classes")?.scrollIntoView({ behavior: "smooth" }); }}>
          <CalendarClock size={16} /> Live classes
        </Link>
        <Link className="account-nav-item" to="/videos" onClick={() => setMobileMenuOpen(false)}>
          <Clock3 size={16} /> YouTube videos
        </Link>
        <button type="button" className={`account-nav-item${activeAccountView === "courses" ? " active" : ""}`} onClick={() => { setActiveAccountView("courses"); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <Award size={16} /> My courses
        </button>
        <button className="account-nav-item logout-link" onClick={() => { setMobileMenuOpen(false); logout(); }}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <main className="account-main">
        <header className="account-top">
          <div>
            <span className="eyebrow">
              <i /> LEARNING OVERVIEW
            </span>
            <h1>{activeAccountView === "profile" ? "Profile Details" : activeAccountView === "payments" ? "Payment History" : activeAccountView === "plans" ? "Membership Plans" : activeAccountView === "courses" ? "My Courses" : "Student Activity"}</h1>
            <p>{activeAccountView === "overview" ? "Track your learning activity, progress, and membership." : activeAccountView === "courses" ? "View the courses available with your current membership." : "Manage this section of your student account."}</p>
          </div>
          <div className="account-top-actions">
            <NotificationBell />
            <button type="button" className="account-user-button" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen(open => !open)}>
              <span className="account-user-avatar">{initials || "ST"}</span>
              <span><b>{user?.name || "Student"}</b><small>Student</small></span>
              <ChevronDown size={15} />
            </button>
            {accountMenuOpen && (
              <div className="account-menu-dropdown" role="menu">
                <button type="button" role="menuitem" onClick={() => { setActiveAccountView("overview"); setAccountMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}><PieChart size={15} /> Dashboard</button>
                <button type="button" role="menuitem" onClick={() => { setActiveAccountView("profile"); setAccountMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}><ShieldCheck size={15} /> Profile</button>
                <button type="button" role="menuitem" onClick={() => { setActiveAccountView("payments"); setAccountMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Download size={15} /> Payments</button>
                <button type="button" role="menuitem" onClick={() => { setActiveAccountView("plans"); setAccountMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Award size={15} /> Membership plans</button>
                <div className="account-menu-divider" />
                <Link role="menuitem" to="/terms" onClick={() => setAccountMenuOpen(false)}><FileText size={15} /> Terms & rules</Link>
                <Link role="menuitem" to="/privacy-policy" onClick={() => setAccountMenuOpen(false)}><Shield size={15} /> Privacy policy</Link>
                <button type="button" role="menuitem" className="account-menu-delete" onClick={() => { setActiveAccountView("deactivate"); setAccountMenuOpen(false); setDeleteError(""); setDeleteConfirmation(""); setShowDeleteConfirmation(true); }}><LogOut size={15} /> Deactivate account</button>
              </div>
            )}
          </div>
        </header>
        {error && <div className="form-result">{error}</div>}
        {announcements.length>0&&<section className="account-section student-announcements"><div className="account-section-heading"><div><span className="eyebrow"><i/> ACADEMY UPDATES</span><h2>Announcements</h2></div></div><div className="student-announcement-list">{announcements.map(item=><article key={item._id} className="student-announcement-card"><div><small>{item.type?.replace(/_/g,' ').toUpperCase()} · {new Date(item.publishAt||item.createdAt).toLocaleDateString()}</small><h3>{item.title}</h3><p>{item.content}</p></div>{item.link&&<a href={item.link} target="_blank" rel="noreferrer" className="btn btn-outline">View <ExternalLink size={14}/></a>}</article>)}</div></section>}
        {!data && !error && (
          <div className="empty-panel">Loading your dashboard…</div>
        )}
        {data && (
          <>
            {activeAccountView === "profile" && <section className="account-section profile-section" id="student-profile">
              <div className="account-section-heading">
                <div>
                  <span className="eyebrow">
                    <i /> YOUR ACCOUNT
                  </span>
                  <h2>Profile details</h2>
                </div>
              </div>
              <div className={`profile-verification ${user?.isEmailVerified ? 'is-verified' : 'is-unverified'}`} role="status">
                {user?.isEmailVerified ? <BadgeCheck size={19} /> : <BadgeX size={19} />}
                <div><strong>{user?.isEmailVerified ? 'Email verified' : 'Email not verified'}</strong><small>{user?.isEmailVerified ? 'Your email is verified. Membership checkout is enabled.' : 'Verify your email before purchasing a membership or accessing paid lectures.'}</small></div>
                {!user?.isEmailVerified && <button type="button" className="btn btn-gold" onClick={resendVerification} disabled={sendingVerification}><MailCheck size={15} /> {sendingVerification ? 'Sending…' : 'Verify email'}</button>}
              </div>
              {verificationNotice && <p className="profile-feedback" role="status">{verificationNotice}</p>}
              <div className="student-id-line"><span>STUDENT ID</span><code>{user?.studentId || user?.id || user?._id || 'Loading…'}</code><span className={`verification-pill ${user?.isEmailVerified ? 'verified' : 'unverified'}`}>{user?.isEmailVerified ? 'VERIFIED' : 'UNVERIFIED'}</span></div>
              <form className="profile-card" onSubmit={saveProfile}>
                <div className="profile-avatar-column">
                  <div className="profile-avatar">
                    {profileImage ? (
                      <img src={profileImage} alt="Your profile" />
                    ) : (
                      <span>{initials || "ST"}</span>
                    )}
                  </div>
                  <label className="profile-photo-button">
                    <Camera size={14} /> Change photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={chooseProfileImage}
                    />
                  </label>
                  <small>JPG, PNG or WebP · up to 5 MB</small>
                </div>
                <div className="profile-fields">
                  <label>
                    Full name
                    <input
                      name="fullName"
                      value={profile.fullName}
                      onChange={updateProfileField}
                      minLength="2"
                      maxLength="100"
                      required
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      name="email"
                      type="email"
                      value={profile.email}
                      onChange={updateProfileField}
                      required
                    />
                    <small>
                      Changing your email requires verification at the new
                      address.
                    </small>
                  </label>
                  <label>
                    Phone number
                    <input
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10,15}"
                      value={profile.mobile}
                      onChange={updateProfileField}
                      placeholder="10–15 digits"
                      maxLength="15"
                    />
                  </label>
                  {profileError && (
                    <p className="profile-feedback error">{profileError}</p>
                  )}
                  {profileMessage && (
                    <p className="profile-feedback success">{profileMessage}</p>
                  )}
                  <button
                    className="btn btn-gold profile-save"
                    type="submit"
                    disabled={savingProfile}
                  >
                    {savingProfile ? (
                      "Saving…"
                    ) : (
                      <>
                        <Save size={15} /> Save changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>}
            {activeAccountView === "overview" && <div className="account-stat-grid student-overview-stats">
              <div className="student-stat-card">
                <span className="student-stat-icon"><BookOpen size={18} /></span>
                <span><small>LECTURES WATCHED</small><b>{watchedLectureCount} / {data.lectureCount || watchedLectureCount}</b></span>
              </div>
              <div className="student-stat-card">
                <span className="student-stat-icon clock"><Clock3 size={18} /></span>
                <span><small>WATCH TIME</small><b>{watchHours} h {watchRemainderMinutes} m</b></span>
              </div>
              <div className="student-stat-card">
                <span className="student-stat-icon target"><Target size={18} /></span>
                <span><small>COURSE PROGRESS</small><b>{courseCount ? `${completedProgress} / ${courseCount}` : "0 / 0"}</b></span>
              </div>
              <div className="student-stat-card">
                <span className="student-stat-icon calendar"><CalendarClock size={18} /></span>
                <span><small>ACTIVE DAYS</small><b>{activeDaysRemaining} / {data.subscription?.plan?.durationDays || activeDaysRemaining}</b></span>
              </div>
            </div>}
            {activeAccountView === "overview" && <div className="student-dashboard-grid">
              <section className="student-dashboard-panel student-learning-chart" id="student-activity">
                <div className="account-section-heading">
                  <div><span className="eyebrow"><i /> LEARNING ACTIVITY</span><h2>Weekly Learning Activity (Last 7 Days)</h2></div>
                </div>
                {weeklyActivity.some(day => Number(day.seconds || 0) > 0) ? (
                  <div className="student-chart" aria-label="Weekly learning activity chart">
                    {weeklyActivity.map((day) => {
                      const seconds = Number(day.seconds || 0);
                      const heightPct = seconds > 0
                        ? Math.max(10, Math.min(100, Math.round((seconds / maxWeeklySeconds) * 100)))
                        : 0;
                      return (
                        <span
                          className={`student-chart-column${seconds > 0 ? " is-active" : ""}`}
                          key={day.date}
                          title={`${day.fullDate}: ${day.minutes} min watched`}
                        >
                          <b className="student-chart-tooltip">{day.fullDate} · {day.minutes}m</b>
                          <span className="student-chart-bar-wrap">
                            {seconds > 0 && <i style={{ height: `${heightPct}%` }} />}
                          </span>
                          <small className="student-chart-day">{day.label}</small>
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-panel compact-empty">Start a lecture to build your weekly learning activity.</div>
                )}
              </section>
              <section className="student-dashboard-panel student-membership-panel">
                <div className="student-membership-title">
                  <span><Award size={17} /> <b>Your Membership</b></span>
                  <span className={data.subscriptionActive ? "student-status-active" : "student-status-inactive"}>{data.subscriptionActive ? "Active" : "Inactive"}</span>
                </div>
                <div className="student-membership-details">
                  <div><span>Plan</span><b>{subscriptionPlanName}</b></div>
                  <div><span>Valid until</span><b>{data.subscription?.endDate ? new Date(data.subscription.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No plan"}</b></div>
                  <div><span>Access</span><b>{courseCount || data.lectureCount || 0} {courseCount ? "Courses" : "Lectures"}</b></div>
                </div>
                <button
                  type="button"
                  className="student-membership-upgrade"
                  onClick={() => { setActiveAccountView("plans"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                >
                  {data.subscriptionActive ? "Upgrade membership" : "Choose membership"}
                  <ArrowUpRight size={14} />
                </button>
                <div className="student-course-access">
                  <h3>Course Access</h3>
                  {membershipCourses.length ? membershipCourses.map(course => (
                    <Link className="student-course-row" to={`/courses/${course.slug}`} key={course._id}>
                      <span className="student-course-icon"><BookOpen size={15} /></span>
                      <span><b>{course.title}</b>                      <small>{course.lessonCount || 0} {course.lessonCount === 1 ? 'video' : 'videos'}</small></span>
                      <span className="student-course-progress"><i><b style={{ width: `${course.progressPercentage || 0}%` }} /></i><small>{course.progressPercentage || 0}%</small></span>
                      <span className="student-course-action"><TrendingUp size={14} /> View</span>
                    </Link>
                  )) : (
                    <div className="student-course-row">
                      <span className="student-course-icon"><BookOpen size={15} /></span>
                      <span><b>{data.subscriptionActive ? "Full lecture library" : "Choose a membership"}</b><small>{data.subscriptionActive ? "Included with your plan" : "Upgrade to unlock courses"}</small></span>
                      <button type="button" className="student-course-action" onClick={() => setActiveAccountView("plans")}><Link to="#membership-plans" onClick={event => event.preventDefault()}>View plans</Link></button>
                    </div>
                  )}
                </div>
              </section>
            </div>}
            {activeAccountView === "overview" && <>
            <section className="account-section live-student-section" id="upcoming-live-classes">
              <div className="account-section-heading"><div><span className="eyebrow"><i /> LEARN LIVE</span><h2>Upcoming live classes</h2></div><span className="live-count"><CalendarClock size={14}/> {liveSessions.length} scheduled</span></div>
              {liveSessions.length ? <div className="student-live-list">{liveSessions.map(session => <article className="student-live-card" key={session._id}><div className="student-live-date"><b>{new Date(session.startsAt).toLocaleDateString('en-IN',{day:'2-digit'})}</b><span>{new Date(session.startsAt).toLocaleDateString('en-IN',{month:'short'})}</span></div><div className="student-live-details"><b>{session.title}</b>{session.description && <p>{session.description}</p>}<small>{new Date(session.startsAt).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} – {new Date(session.endsAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</small></div><a className="btn btn-gold student-live-join" href={session.meetingUrl} target="_blank" rel="noreferrer"><Video size={15}/> Join class <ExternalLink size={13}/></a></article>)}</div> : <div className="empty-panel"><CalendarClock size={24}/><h3>No live classes available for your membership</h3><p>Classes your membership can access will appear here with their meeting link.</p></div>}
              <p className="live-sharing-note">Screen sharing is provided inside the linked Google Meet, Zoom, or Teams meeting.</p>
            </section>
            <section className="account-section student-recent-activity" id="student-recent-activity">
              <div className="account-section-heading">
                <div>
                  <span className="eyebrow">
                    <i /> RECENT ACTIVITY
                  </span>
                  <h2>Recent Activity</h2>
                </div>
                <Link to="/lectures" className="text-link">
                  View All <ArrowUpRight size={14} />
                </Link>
              </div>
              {data.progress?.length ? (
                <div className="activity-list">
                  {data.progress.map((p) => (
                    <div className="activity-item" key={p._id}>
                      <div className="activity-icon">
                        <BookOpen />
                      </div>
                      <div>
                        <b>{p.lectureId?.title || "Lecture"}</b>
                        <small>
                          {p.completed ? "Completed" : "In progress"} ·{" "}
                          {Math.floor(p.seconds / 60)} min watched
                        </small>
                      </div>
                      <span>
                        {p.completed ? (
                          <CheckCircle2 size={17} />
                        ) : (
                          <Clock3 size={17} />
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-panel">
                  <BookOpen size={25} />
                  <h3>Your learning activity will appear here.</h3>
                  <p>Start with a lecture and track your progress as you go.</p>
                  <Link to="/lectures" className="text-link">
                    Explore lectures <ArrowUpRight size={15} />
                  </Link>
                </div>
              )}
            </section>
            </>}
            {activeAccountView === "payments" && <section className="account-section">
              <div className="account-section-heading">
                <div>
                  <span className="eyebrow">
                    <i /> TRANSACTION HISTORY
                  </span>
                  <h2>Recent payments</h2>
                </div>
              </div>
              {data.payments?.length ? (
                <div className="data-table">
                  <div className="data-table-head">
                    <span>PLAN</span>
                    <span>AMOUNT</span>
                    <span>STATUS</span>
                    <span>DATE</span>
                  </div>
                  {data.payments.map((p) => (
                    <div className="data-table-row" key={p._id}>
                      <span>{p.planName}</span>
                      <span>
                        ₹{(p.amountPaise / 100).toLocaleString("en-IN")}
                      </span>
                      <span>{p.status}</span>
                      <span className="payment-actions-cell">
                        {new Date(p.createdAt).toLocaleDateString()}
                        {p.paymentScreenshot && (
                          <a
                            className="receipt-proof-link"
                            href={p.paymentScreenshot}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View payment proof screenshot"
                          >
                            <ExternalLink size={12} /> View proof
                          </a>
                        )}
                        {p.status === "paid" && (
                          <button
                            type="button"
                            className="receipt-download-button"
                            disabled={downloadingReceiptId === p._id}
                            onClick={() => downloadBillPdf(p._id)}
                            title="Download official PDF receipt"
                          >
                            <Download size={13} /> {downloadingReceiptId === p._id ? "Downloading…" : "Bill PDF"}
                          </button>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="muted-copy">
                  Your payment history will appear here after checkout.
                </p>
              )}
            </section>}
            {activeAccountView === "courses" && <section className="account-section">
              <div className="account-section-heading">
                <div>
                  <span className="eyebrow"><i /> YOUR MEMBERSHIP</span>
                  <h2>Courses you can access</h2>
                </div>
              </div>
              {membershipCourses.length ? (
                <div className="student-dashboard-panel student-course-access">
                  {membershipCourses.map(course => (
                    <Link className="student-course-row" to={`/courses/${course.slug}`} key={course._id}>
                      <span className="student-course-icon"><BookOpen size={15} /></span>
                      <span><b>{course.title}</b><small>{course.lessonCount || 0} {course.lessonCount === 1 ? 'video' : 'videos'}</small></span>
                      <span className="student-course-progress"><i><b style={{ width: `${course.progressPercentage || 0}%` }} /></i><small>{course.progressPercentage || 0}%</small></span>
                      <span className="student-course-action"><TrendingUp size={14} /> View</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="empty-panel">
                  <BookOpen size={25} />
                  <h3>{data.subscriptionActive ? "No courses are available with your current membership." : "You need an active membership to view courses."}</h3>
                  <p>Choose a membership plan to see the courses included with your access.</p>
                  <button type="button" className="text-link" onClick={() => setActiveAccountView("plans")}>View membership plans <ArrowUpRight size={15} /></button>
                </div>
              )}
            </section>}
          </>
        )}
        {activeAccountView === "plans" && <section className="account-section" id="membership-plans">
          <div className="account-section-heading">
            <div>
              <span className="eyebrow">
                <i /> MEMBERSHIP OPTIONS
              </span>
              <h2>{data?.subscriptionActive ? "Upgrade or extend your membership" : "Choose your learning plan"}</h2>
              {data?.subscriptionActive && (
                <p className="plan-upgrade-subhead">
                  Current plan: <strong>{subscriptionPlanName}</strong> (Active until {data.subscription?.endDate ? new Date(data.subscription.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}). Select any plan to upgrade your access.
                </p>
              )}
            </div>
            <span className="secure-note">
              <ShieldCheck size={14} /> Razorpay secure checkout
            </span>
          </div>
          {plansLoading ? (
            <div className="empty-panel">Loading membership plans…</div>
          ) : plansError ? (
            <div className="form-error">
              Membership plans could not be loaded: {plansError}
            </div>
          ) : plans.length ? (
            <>
              <div className="plans-grid">
                {plans.map((p) => {
                  const isCurrentPlan = data?.subscriptionActive && (String(data?.subscription?.plan?._id || data?.subscription?.plan) === String(p._id));
                  return (
                    <article className={`plan-card${isCurrentPlan ? " current-active-plan" : ""}`} key={p._id}>
                      <div className="plan-card-top-tags">
                        <span>{p.durationDays} DAYS</span>
                        {isCurrentPlan && <span className="plan-active-badge">Active Plan</span>}
                      </div>
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                      {(() => {
                        const offer = activeOffers
                          .filter(o => (o.membershipPlans || []).some(mp => String(mp._id || mp) === String(p._id)))
                          .filter(o => !o.endAt || new Date(o.endAt).getTime() > offerClock)
                          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];
                        if (!offer) return <b>₹{Number(p.price || 0).toLocaleString("en-IN")}</b>;
                        const countdown = getOfferCountdown(offer.endAt, offerClock);
                        const discountAmount = offer.isFree
                          ? Number(p.price)
                          : offer.discountType === "percentage"
                            ? Number(p.price) * Number(offer.discountValue) / 100
                            : Number(offer.discountValue);
                        const final = offer.isFree
                          ? 0
                          : Math.max(0, Number(p.price) - Math.min(Number(p.price), discountAmount));
                        return (
                          <div className="plan-offer-price">
                            <small className="plan-offer-badge">
                              {offer.isFree
                                ? "FREE MEMBERSHIP"
                                : offer.discountType === "percentage"
                                  ? `${offer.discountValue}% OFF`
                                  : `₹${offer.discountValue} OFF`}
                            </small>
                            <b>
                              {final > 0 && <span className="plan-original-price">₹{Number(p.price || 0).toLocaleString("en-IN")}</span>}
                              ₹{final.toLocaleString("en-IN")}
                            </b>
                            {offer.couponCode && <small>Coupon: <strong>{offer.couponCode}</strong> — enter at checkout</small>}
                            {!countdown.expired && offer.endAt && (
                              <div className="plan-offer-countdown" role="timer" aria-label="Offer ends in">
                                <Clock3 size={15} />
                                <span className="plan-offer-countdown-text">
                                  Offer ends in <strong>{formatOfferCountdown(countdown)}</strong>
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                      <ul>
                        {(p.features || []).map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                      {p.courses?.length ? <p className="plan-included-courses"><strong>Included courses:</strong> {p.courses.map((course) => course.title).join(", ")}</p> : <p className="plan-included-courses">Access to the full lecture library.</p>}
                      <Link
                        className={`btn ${isCurrentPlan ? "btn-outline" : "btn-gold"}`}
                        to={`/checkout/${p._id}`}
                      >
                        {isCurrentPlan ? "Renew / Extend plan" : data?.subscriptionActive ? "Upgrade to this plan" : "Choose plan"} <ArrowUpRight size={15} />
                      </Link>
                    </article>
                  );
                })}
              </div>
              <div className="cash-payment-info-banner">
                <div>
                  <strong>Want to purchase or upgrade via Cash?</strong>
                  <p>Contact the academy owner directly to pay in cash. The owner will activate your chosen plan and provide a payment screenshot as verified proof.</p>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-panel">
              Plans will appear here when published by the academy.
            </div>
          )}
        </section>}
        {activeAccountView === "deactivate" && <section className="account-delete-section">
          <div>
            <span className="eyebrow"><i /> ACCOUNT CONTROL</span>
            <h2>Delete your account</h2>
            <p>
              This permanently removes your profile, subscription records,
              learning progress, ratings, and comments. Payment history is
              retained for financial records and will not be deleted.
            </p>
          </div>
          <button
            className="account-delete-button"
            type="button"
            onClick={() => {
              setDeleteError("");
              setDeleteConfirmation("");
              setShowDeleteConfirmation(true);
            }}
          >
            Delete account
          </button>
        </section>}
      </main>
      {showDeleteConfirmation && (
        <div className="account-delete-backdrop">
          <section
            className="account-delete-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
          >
            <span className="eyebrow"><i /> ACCOUNT DEACTIVATION</span>
            <h2 id="delete-account-title">Deactivate your account?</h2>
            <p>
              Your account will be deactivated and you will be logged out. Your profile, memberships, learning progress, ratings, comments, and payment history will be retained. An administrator can restore your account if you contact support.
            </p>
            <form onSubmit={deleteAccount}>
              <label htmlFor="delete-account-confirmation">
                Type <strong>DELETE</strong> to confirm
              </label>
              <input
                id="delete-account-confirmation"
                autoComplete="off"
                value={deleteConfirmation}
                onChange={(event) => setDeleteConfirmation(event.target.value)}
              />
              {deleteError && <p className="account-delete-error">{deleteError}</p>}
              <div className="account-delete-dialog-actions">
                <button
                  type="button"
                  className="account-delete-cancel"
                  disabled={deletingAccount}
                  onClick={() => setShowDeleteConfirmation(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="account-delete-button"
                  disabled={deleteConfirmation !== "DELETE" || deletingAccount}
                >
                  {deletingAccount ? "Deactivating…" : "Deactivate account"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
