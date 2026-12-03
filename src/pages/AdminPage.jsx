import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  BookOpen,
  Check,
  ClipboardList,
  FileVideo,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  Send,
  Trash2,
  Video,
  Edit3,
  Download,
  ExternalLink,
} from "lucide-react";
import {
  apiRequest,
  API_BASE,
  getAccessToken,
  setAccessToken,
  setCachedUser,
  signOut,
  getVerifiedAuthSession,
} from "../services/api.js";
import { youtubeId } from "../components/VideoCard.jsx";
import CoursePlaylistEditor from "../components/CoursePlaylistEditor.jsx";
import LectureCatalogManager from "../components/LectureCatalogManager.jsx";
import StudentManager from "../components/StudentManager.jsx";
import ContactInbox from "../components/ContactInbox.jsx";
import "../styles/pages/AuthPage.css";
import "../styles/pages/AdminPage.css";
import { connectLiveUpdates } from "../services/socket.js";
import LiveClassesManager from "../components/LiveClassesManager.jsx";
import AdminManualPayments from "../components/AdminManualPayments.jsx";
import SiteContentManager from "../components/SiteContentManager.jsx";
import AdminNavigation from "../components/AdminNavigation.jsx";
import { adminMenu as menu } from "../config/adminMenu.js";


export default function AdminPage() {
  const [user, setUser] = useState(null),
    [authChecking, setAuthChecking] = useState(true),
    [section, setSection] = useState("overview"),
    [data, setData] = useState(null),
    [rows, setRows] = useState([]),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [login, setLogin] = useState({ email: "", password: "" }),
    [form, setForm] = useState({
      title: "",
      description: "",
      category: "Market Structure",
      url: "",
      thumbnailUrl: "",
      published: true,
    });
  const [lectureSearch, setLectureSearch] = useState(""),
    [videoSearch, setVideoSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState(""),
    [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [includeDeletedStudents, setIncludeDeletedStudents] = useState(false);
  const [adminSearch, setAdminSearch] = useState(""),
    [adminSearchQuery, setAdminSearchQuery] = useState("");
  const [studentSubscriptionFilter, setStudentSubscriptionFilter] =
      useState("all"),
    [studentPlanFilter, setStudentPlanFilter] = useState("all"),
    [studentPlans, setStudentPlans] = useState([]);
  const [lecture, setLecture] = useState({
    title: "",
    description: "",
    category: "Forex Fundamentals",
    videoProvider: "google_drive",
    videoReference: "",
    durationMinutes: 0,
    isDemo: false,
    isPremium: true,
    published: false,
    thumbnailUrl: "",
    accessAudience: "active_subscribers",
    allowedPlans: [],
  });
  const [lectureStudyMaterialFile, setLectureStudyMaterialFile] = useState(null);
  const [lectureStudyMaterialTitle, setLectureStudyMaterialTitle] = useState("");
  const [plan, setPlan] = useState({
    name: "",
    description: "",
    priceRupees: "",
    durationDays: "30",
    features: "Structured learning\nPremium lecture access",
    courseIds: [],
  });
  const [planCourses, setPlanCourses] = useState([]);
  const [editingPlanId, setEditingPlanId] = useState("");
  const [newAdmin, setNewAdmin] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
  });
  const [editingAdminId, setEditingAdminId] = useState("");
  const [editingAdminActive, setEditingAdminActive] = useState(true);
  const newAdminPasswordRules = { length: newAdmin.password.length >= 8, uppercase: /[A-Z]/.test(newAdmin.password), number: /[0-9]/.test(newAdmin.password), symbol: /[^A-Za-z0-9]/.test(newAdmin.password) };
  const [playlistLectures, setPlaylistLectures] = useState([]),
    [courseCategories, setCourseCategories] = useState([]);
  const [announcement, setAnnouncement] = useState({
    title: "",
    content: "",
    audience: "everyone",
    plans: [],
    selectedUsers: [],
    channels: { website: true, email: false },
    type: "general",
    status: "published",
    publishAt: null,
    expiresAt: null,
    link: "",
    bannerUrl: "",
  });
  const [offer, setOffer] = useState({
    name: "",
    description: "",
    membershipPlans: [],
    discountType: "percentage",
    discountValue: "",
    isFree: false,
    couponCode: "",
    audience: "all",
    usageLimit: "",
    perStudentLimit: "1",
    durationPreset: "custom",
    durationCustom: "",
    startAt: "",
    endAt: "",
    status: "active",
  });
  const [offerPlans, setOfferPlans] = useState([]),
    [offers, setOffers] = useState([]),
    [editingOfferId, setEditingOfferId] = useState(""),
    [editingAnnouncementId, setEditingAnnouncementId] = useState(""),
    [deliveryRows, setDeliveryRows] = useState([]),
    [deliveryAnnouncement, setDeliveryAnnouncement] = useState(""),
    [exportFilters, setExportFilters] = useState({
      subscriptionStatus: "",
      planId: "",
      verified: "",
      accountStatus: "",
      search: "",
      paymentStatus: "",
      from: "",
      to: "",
    }),
    [exportBusy, setExportBusy] = useState(false),
    [announcementPreview, setAnnouncementPreview] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    getVerifiedAuthSession()
      .then((session) => {
        if (!active) return;
        const currentUser = session?.user;
        if (
          currentUser &&
          ["admin", "super_admin", "content_manager", "support_staff"].includes(
            currentUser.role,
          )
        ) {
          setUser(currentUser);
        } else if (currentUser?.role === "student") {
          setCachedUser(currentUser);
          navigate("/dashboard", { replace: true });
        } else if (currentUser) {
          setAccessToken("");
          setCachedUser(null);
          setError(
            "This account does not have an administrator role. Please sign in with your administrator account.",
          );
        }
      })
      .catch((e) => {
        if (active)
          setError(`Unable to verify administrator access: ${e.message}`);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);
  useEffect(() => {
    const timer = setTimeout(
      () => setStudentSearchQuery(studentSearch.trim()),
      300,
    );
    return () => clearTimeout(timer);
  }, [studentSearch]);
  useEffect(() => {
    const timer = setTimeout(
      () => setAdminSearchQuery(adminSearch.trim()),
      300,
    );
    return () => clearTimeout(timer);
  }, [adminSearch]);
  const load = async (sec) => {
    setError("");
    try {
      if (sec === "overview") {
        const response = await apiRequest("/api/admin/dashboard");
        setData(response.data || response);
        return;
      }
      if (sec === "courses") {
        const [
          courseResponse,
          lectureResponse,
          categoryResponse,
          planResponse,
        ] = await Promise.all([
          apiRequest("/api/admin/courses"),
          apiRequest("/api/admin/courses/lectures"),
          apiRequest("/api/admin/categories"),
          apiRequest("/api/admin/plans"),
        ]);
        const courseData = courseResponse.data || courseResponse;
        const lectureData = lectureResponse.data || lectureResponse;
        const categoryData = categoryResponse.data || categoryResponse;
        const planData = planResponse.data || planResponse;
        setRows(courseData.courses || []);
        setPlaylistLectures(lectureData.lectures || []);
        setCourseCategories(categoryData.categories || []);
        setStudentPlans(planData.plans || []);
        return;
      }
      if (sec === "announcements") {
        const [planResponse, annResponse] = await Promise.all([
          apiRequest("/api/admin/plans"),
          apiRequest("/api/admin/announcements/manage"),
        ]);
        const pd = planResponse.data || planResponse;
        const ad = annResponse.data || annResponse;
        setStudentPlans(pd.plans || []);
        setOfferPlans(pd.plans || []);
        setRows(ad.announcements || []);
        return;
      }
      if (sec === "export") {
        const p = await apiRequest("/api/admin/plans");
        const d = p.data || p;
        setStudentPlans(d.plans || []);
        setOfferPlans(d.plans || []);
        return;
      }
      if (sec === "offers") {
        const [offersResponse, plansResponse] = await Promise.all([
          apiRequest("/api/admin/offers"),
          apiRequest("/api/admin/plans"),
        ]);
        const offersData = offersResponse.data || offersResponse;
        const plansData = plansResponse.data || plansResponse;
        setOffers(offersData.offers || []);
        setOfferPlans(plansData.plans || []);
        return;
      }
      if (sec === "plans") {
        const [plansResponse, coursesResponse] = await Promise.all([
          apiRequest("/api/admin/plans"),
          apiRequest("/api/admin/courses"),
        ]);
        const plansData = plansResponse.data || plansResponse;
        const coursesData = coursesResponse.data || coursesResponse;
        setRows(plansData.plans || []);
        setPlanCourses(coursesData.courses || []);
        return;
      }
      if (sec === "students" || sec === "admins") {
        const params = new URLSearchParams({
          role: sec === "students" ? "student" : "admin",
        });
        const search =
          sec === "students" ? studentSearchQuery : adminSearchQuery;
        if (search) params.set("search", search);
        if (sec === "students") {
          if (includeDeletedStudents) params.set("includeDeleted", "true");
          if (studentSubscriptionFilter !== "all")
            params.set("subscriptionStatus", studentSubscriptionFilter);
          if (studentPlanFilter !== "all")
            params.set("planId", studentPlanFilter);
        }
        const [usersResponse, plansResponse] =
          sec === "students"
            ? await Promise.all([
                apiRequest(`/api/admin/users?${params.toString()}`),
                apiRequest("/api/admin/plans"),
              ])
            : [await apiRequest(`/api/admin/users?${params.toString()}`), null];
        const usersData = usersResponse.data || usersResponse;
        setRows(usersData.users || []);
        if (plansResponse) {
          const plansData = plansResponse.data || plansResponse;
          setStudentPlans(plansData.plans || []);
        }
        return;
      }
      if (sec === "lectures") {
        const p = await apiRequest("/api/admin/plans");
        setStudentPlans((p.data || p).plans || []);
      }
      const routes = {
        lectures: "/api/admin/lectures?limit=100",
        videos: "/api/admin/youtube-videos",
        payments: "/api/admin/payments",
        messages: "/api/admin/contact-messages",
        audit: "/api/admin/audit-logs",
      };
      if (routes[sec]) {
        const response = await apiRequest(routes[sec]);
        const d = response.data || response;
        setRows(
          d.items ||
            d.courses ||
            d.lectures ||
            d.plans ||
            d.users ||
            d.payments ||
            d.messages ||
            d.logs ||
            [],
        );
      }
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    if (user) load(section);
  }, [
    user,
    section,
    studentSubscriptionFilter,
    studentPlanFilter,
    studentSearchQuery,
    adminSearchQuery,
    includeDeletedStudents,
  ]);
  useEffect(() => {
    if (!user) return;
    const socket = connectLiveUpdates();
    if (!socket) return;
    const refreshSubscriptionViews = () => {
      if (section === "students" || section === "overview") load(section);
    };
    socket.on("subscriptions:updated", refreshSubscriptionViews);
    socket.on("connect", refreshSubscriptionViews);
    return () => {
      socket.off("subscriptions:updated", refreshSubscriptionViews);
      socket.off("connect", refreshSubscriptionViews);
      socket.disconnect();
    };
  }, [
    user,
    section,
    studentSubscriptionFilter,
    studentPlanFilter,
    studentSearchQuery,
    adminSearchQuery,
    includeDeletedStudents,
  ]);
  const doLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(login),
        noRefresh: true,
      });
      const session = response.data || response;
      if (!session.user || !session.accessToken)
        throw new Error(
          "The server returned an incomplete login response. Please try again.",
        );
      if (
        !["admin", "super_admin", "content_manager", "support_staff"].includes(
          session.user.role,
        )
      ) {
        setAccessToken("");
        setCachedUser(null);
        throw new Error(
          "This account does not have admin permissions. Your previous session was cleared.",
        );
      }
      setAccessToken(session.accessToken);
      setCachedUser(session.user);
      setUser(session.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const logout = async () => {
    await signOut();
    setUser(null);
    navigate("/");
  };
  const saveLecture = async (e) => {
    e.preventDefault();
    if (lectureStudyMaterialFile && (!lectureStudyMaterialFile.name.toLowerCase().endsWith(".pdf") || lectureStudyMaterialFile.size > 20 * 1024 * 1024)) {
      setError("Study material must be a PDF file no larger than 20 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const createdResponse = await apiRequest("/api/admin/lectures", {
        method: "POST",
        body: JSON.stringify(lecture),
      });
      const createdLecture = createdResponse?.data?.lecture || createdResponse?.lecture || createdResponse?.data;
      const lectureId = createdLecture?._id || createdLecture?.id;
      let materialUploadFailed = false;
      if (lectureStudyMaterialFile && lectureId) {
        const resourceBody = new FormData();
        resourceBody.set("document", lectureStudyMaterialFile);
        resourceBody.set("type", "study_material");
        resourceBody.set("title", lectureStudyMaterialTitle.trim() || lectureStudyMaterialFile.name.replace(/\.pdf$/i, ""));
        try {
          await apiRequest(`/api/admin/lectures/${lectureId}/resources`, { method: "POST", body: resourceBody });
        } catch (uploadError) {
          materialUploadFailed = true;
          setError(`Paid lecture was created, but study material upload failed: ${uploadError.message}. You can attach it from Edit lecture.`);
        }
      }
      if (!materialUploadFailed) setNotice(lectureStudyMaterialFile ? "Paid lecture and study material created successfully." : "Lecture created successfully.");
      setLecture({
        title: "", description: "", category: "Forex Fundamentals", videoProvider: "google_drive",
        videoReference: "", durationMinutes: 0, isDemo: false, isPremium: true, published: false,
        thumbnailUrl: "", accessAudience: "active_subscribers", allowedPlans: [],
      });
      setLectureStudyMaterialFile(null);
      setLectureStudyMaterialTitle("");
      await load("lectures");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const saveVideo = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/admin/youtube-videos", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setNotice(
        form.published
          ? "YouTube video saved and published."
          : "YouTube video saved as a draft.",
      );
      setForm({
        title: "",
        description: "",
        category: "Market Structure",
        url: "",
        thumbnailUrl: "",
        published: true,
      });
      await load("videos");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const savePlan = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest(editingPlanId ? `/api/admin/plans/${editingPlanId}` : "/api/admin/plans", {
        method: editingPlanId ? "PATCH" : "POST",
        body: JSON.stringify({
          ...plan,
          features: plan.features
            .split(/\r?\n/)
            .map((feature) => feature.trim())
            .filter(Boolean),
        }),
      });
      setNotice(response.message || (editingPlanId ? "Membership plan updated." : "Membership plan created."));
      setEditingPlanId("");
      setPlan({
        name: "",
        description: "",
        priceRupees: "",
        durationDays: "30",
        features: "",
        courseIds: [],
      });
      await load("plans");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const startPlanEdit = (p) => {
    setEditingPlanId(p._id);
    setPlan({
      name: p.name || "",
      description: p.description || "",
      priceRupees: String(p.price ?? ""),
      durationDays: String(p.durationDays ?? "30"),
      features: (p.features || []).join("\n"),
      courseIds: (p.courses || []).map((course) => String(course._id || course)),
    });
    setError("");
    setNotice("");
  };
  const cancelPlanEdit = () => {
    setEditingPlanId("");
    setPlan({
      name: "",
      description: "",
      priceRupees: "",
      durationDays: "30",
      features: "",
      courseIds: [],
    });
  };
  const deletePlan = async (p) => {
    const confirmed = window.confirm(
      `Remove the "${p.name}" plan from offers? Existing subscription/payment history will be preserved.`,
    );
    if (!confirmed) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest(`/api/admin/plans/${p._id}`, {
        method: "DELETE",
      });
      setNotice(response.message || "Plan removed.");
      await load("plans");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const createAdmin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let response;
      if (editingAdminId) {
        const updateBody = {
          fullName: newAdmin.fullName,
          email: newAdmin.email,
          mobile: newAdmin.mobile,
          isActive: editingAdminActive,
        };
        if (newAdmin.password) updateBody.password = newAdmin.password;
        response = await apiRequest(`/api/admin/users/${editingAdminId}/admin`, {
          method: "PATCH",
          body: JSON.stringify(updateBody),
        });
      } else {
        response = await apiRequest("/api/admin/users/admin", {
          method: "POST",
          body: JSON.stringify(newAdmin),
        });
      }
      setNotice(response.message || (editingAdminId ? "Admin account updated." : "Admin account created."));
      setNewAdmin({ fullName: "", email: "", mobile: "", password: "" });
      setEditingAdminId("");
      setEditingAdminActive(true);
      await load("admins");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const startEditAdmin = (admin) => {
    setEditingAdminId(admin._id);
    setEditingAdminActive(Boolean(admin.isActive));
    setNewAdmin({
      fullName: admin.fullName || "",
      email: admin.email || "",
      mobile: admin.mobile || "",
      password: "",
    });
    setError("");
    setNotice("");
  };
  const cancelEditAdmin = () => {
    setEditingAdminId("");
    setEditingAdminActive(true);
    setNewAdmin({ fullName: "", email: "", mobile: "", password: "" });
  };
  const removeAdmin = async (admin) => {
    if (!confirm(`Remove admin account "${admin.fullName || admin.email}"? This will deactivate and revoke their access.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest(`/api/admin/users/${admin._id}/admin`, {
        method: "DELETE",
      });
      setNotice(response.message || "Admin account removed.");
      if (editingAdminId === admin._id) cancelEditAdmin();
      await load("admins");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const saveCourse = async (course) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest("/api/admin/courses", {
        method: "POST",
        body: JSON.stringify(course),
      });
      setNotice(response.message || "Playlist created.");
      await load("courses");
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const updateCourse = async (id, course) => {
    setBusy(true);
    setError("");
    try {
      const response = await apiRequest(`/api/admin/courses/${id}`, {
        method: "PATCH",
        body: JSON.stringify(course),
      });
      setNotice(response.message || "Course updated.");
      await load("courses");
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const deleteCourse = async (course) => {
    if (
      !window.confirm(
        `Delete ${course.title}? Its individual lectures will remain.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      const response = await apiRequest(`/api/admin/courses/${course._id}`, {
        method: "DELETE",
      });
      setNotice(response.message || "Course deleted.");
      await load("courses");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const sendAnnouncement = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...announcement,
        plans: announcement.plans,
        selectedUsers: announcement.selectedUsers,
        channels: announcement.channels,
        publishAt: announcement.publishAt
          ? new Date(announcement.publishAt).toISOString()
          : null,
        expiresAt: announcement.expiresAt
          ? new Date(announcement.expiresAt).toISOString()
          : null,
      };
      await apiRequest(
        editingAnnouncementId
          ? `/api/admin/announcements/manage/${editingAnnouncementId}`
          : "/api/admin/announcements/manage",
        {
          method: editingAnnouncementId ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setNotice(
        editingAnnouncementId
          ? "Announcement updated."
          : "Announcement created and published/scheduled.",
      );
      setAnnouncementPreview(null);
      setEditingAnnouncementId("");
      setAnnouncement({
        title: "",
        content: "",
        audience: "everyone",
        plans: [],
        selectedUsers: [],
        channels: { website: true, email: false },
        type: "general",
        status: "published",
        publishAt: null,
        expiresAt: null,
        link: "",
        bannerUrl: "",
      });
      await load("announcements");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const editAnnouncement = (a) => {
    setEditingAnnouncementId(a._id);
    setAnnouncement({
      title: a.title || "",
      content: a.content || "",
      audience: a.audience || "everyone",
      plans: (a.plans || []).map((p) => String(p._id || p)),
      selectedUsers: (a.selectedUsers || []).map((p) => String(p._id || p)),
      channels: {
        website: a.channels?.website !== false,
        email: Boolean(a.channels?.email),
      },
      type: a.type || "general",
      status: a.status || "draft",
      publishAt: a.publishAt ? toLocalDateTime(a.publishAt) : null,
      expiresAt: a.expiresAt ? toLocalDateTime(a.expiresAt) : null,
      link: a.link || "",
      bannerUrl: a.bannerUrl || "",
    });
    setAnnouncementPreview(null);
  };
  const deleteAnnouncement = async (a) => {
    if (!window.confirm(`Delete announcement "${a.title}"?`)) return;
    try {
      await apiRequest(`/api/admin/announcements/manage/${a._id}`, {
        method: "DELETE",
      });
      await load("announcements");
      setNotice("Announcement deleted.");
    } catch (e) {
      setError(e.message);
    }
  };
  const loadDeliveryLog = async (a) => {
    try {
      const r = await apiRequest(
        `/api/admin/announcements/manage/${a._id}/deliveries`,
      );
      setDeliveryRows((r.data || r).deliveries || []);
      setDeliveryAnnouncement(a.title);
    } catch (e) {
      setError(e.message);
    }
  };
  const previewAnnouncement = async () => {
    setBusy(true);
    try {
      const payload = {
        ...announcement,
        selectedUsers: announcement.selectedUsers,
      };
      const r = await apiRequest("/api/admin/announcements/preview-audience", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setAnnouncementPreview((r.data || r).count);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const saveOffer = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      let startAt = new Date(offer.startAt);
      let endAt = new Date(offer.endAt);
      if (
        offer.durationPreset === "minute-custom" &&
        (!Number.isInteger(Number(offer.durationCustom)) || Number(offer.durationCustom) < 1)
      ) {
        throw new Error("Enter a custom offer duration of at least 1 minute.");
      }
      const presetMinutes = offer.durationPreset === "minute-custom"
        ? Number(offer.durationCustom)
        : offer.durationPreset === "custom"
          ? 0
          : Number(offer.durationPreset);
      if (presetMinutes > 0) {
        if (!Number.isFinite(presetMinutes) || presetMinutes < 1) {
          throw new Error("Offer duration must be at least 1 minute.");
        }
        startAt = new Date();
        endAt = new Date(startAt.getTime() + presetMinutes * 60 * 1000);
      }
      const payload = {
        ...offer,
        durationMinutes: offer.durationPreset === "custom" && !offer.durationCustom ? undefined : presetMinutes,
        discountValue: offer.isFree ? 100 : Number(offer.discountValue),
        usageLimit: offer.usageLimit ? Number(offer.usageLimit) : undefined,
        perStudentLimit: Number(offer.perStudentLimit || 1),
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
        couponCode: offer.couponCode || undefined,
      };
      await apiRequest(
        editingOfferId
          ? `/api/admin/offers/${editingOfferId}`
          : "/api/admin/offers",
        {
          method: editingOfferId ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setNotice(editingOfferId ? "Offer updated." : "Offer created.");
      setEditingOfferId("");
      setOffer({
        name: "",
        description: "",
        membershipPlans: [],
        discountType: "percentage",
        discountValue: "",
        isFree: false,
        couponCode: "",
        audience: "all",
        usageLimit: "",
        perStudentLimit: "1",
        durationPreset: "custom",
        durationCustom: "",
        startAt: "",
        endAt: "",
        status: "active",
      });
      await load("offers");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const editOffer = (o) => {
    setEditingOfferId(o._id);
    setOffer({
      name: o.name || "",
      description: o.description || "",
      membershipPlans: (o.membershipPlans || []).map((p) => String(p._id || p)),
      discountType: o.discountType || "percentage",
      discountValue: String(o.discountValue ?? ""),
      isFree: Boolean(o.isFree),
      couponCode: o.couponCode || "",
      audience: o.audience || "all",
      usageLimit: o.usageLimit ? String(o.usageLimit) : "",
      perStudentLimit: String(o.perStudentLimit || 1),
      durationPreset: o.durationMinutes
        ? ["5", "15", "30", "60", "120", "1440"].includes(String(o.durationMinutes))
          ? String(o.durationMinutes)
          : "minute-custom"
        : "custom",
      durationCustom: o.durationMinutes ? String(o.durationMinutes) : "",
      startAt: toLocalDateTime(o.startAt),
      endAt: toLocalDateTime(o.endAt),
      status: o.status || "active",
    });
  };
  const toggleOffer = async (o) => {
    try {
      const next = o.status === "disabled" ? "active" : "disabled";
      await apiRequest(`/api/admin/offers/${o._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      await load("offers");
      setNotice(`Offer ${next}.`);
    } catch (e) {
      setError(e.message);
    }
  };
  const deleteOffer = async (o) => {
    if (!window.confirm(`Delete offer ${o.name}?`)) return;
    try {
      await apiRequest(`/api/admin/offers/${o._id}`, { method: "DELETE" });
      await load("offers");
      setNotice("Offer deleted.");
    } catch (e) {
      setError(e.message);
    }
  };
  const exportStudents = async () => {
    setExportBusy(true);
    setError("");
    try {
      const q = new URLSearchParams(
        Object.entries(exportFilters).filter(([, v]) => v),
      );
      const response = await fetch(
        `${API_BASE}/api/admin/students/export.xlsx?${q}`,
        {
          credentials: "include",
          headers: getAccessToken()
            ? { Authorization: `Bearer ${getAccessToken()}` }
            : {},
        },
      );
      if (!response.ok) {
        const d = await response.json().catch(() => ({}));
        throw new Error(d.message || "Excel export failed");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `TBLTH-Student-Export-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setNotice("Student Excel export downloaded.");
    } catch (e) {
      setError(e.message);
    } finally {
      setExportBusy(false);
    }
  };
  const downloadReceiptPdf = async (paymentId) => {
    try {
      const session = await getVerifiedAuthSession();
      const token = session?.accessToken || getAccessToken();
      const response = await fetch(`${API_BASE}/api/payments/${paymentId}/receipt`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
      });
      if (!response.ok) throw new Error("Could not download receipt.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `TBLTH-receipt-${paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (e) {
      setError(e.message || "Failed to download receipt.");
    }
  };
  const updateVideo = async (v, patch) => {
    try {
      await apiRequest(`/api/admin/youtube-videos/${v._id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await load("videos");
      setNotice("Video updated.");
    } catch (e) {
      setError(e.message);
    }
  };
  const deleteVideo = async (v) => {
    if (!confirm(`Delete "${v.title}"?`)) return;
    try {
      await apiRequest(`/api/admin/youtube-videos/${v._id}`, {
        method: "DELETE",
      });
      await load("videos");
      setNotice("Video removed.");
    } catch (e) {
      setError(e.message);
    }
  };
  const filteredLectures = rows.filter((l) =>
    `${l.title || ""} ${l.description || ""} ${l.category?.name || l.category || ""} ${l.isDemo ? "demo" : ""} ${l.isPremium ? "premium" : "free"} ${l.published ? "published" : "draft"}`
      .toLowerCase()
      .includes(lectureSearch.trim().toLowerCase()),
  );
  const filteredVideos = rows.filter((v) =>
    `${v.title || ""} ${v.description || ""} ${v.category || ""} ${v.url || ""} ${v.published ? "published" : "draft"}`
      .toLowerCase()
      .includes(videoSearch.trim().toLowerCase()),
  );
  if (authChecking)
    return (
      <main className="admin-access-check">
        Verifying administrator access…
      </main>
    );
  if (!user)
    return (
      <div className="auth-page admin-auth">
        <div className="auth-art">
          <div className="auth-art-grid" />
          <Link to="/" className="account-logo">
            TBLTH <span>ADMIN</span>
          </Link>
          <div className="auth-art-copy">
            <span className="eyebrow">
              <i /> RESTRICTED WORKSPACE
            </span>
            <h1>
              Manage the
              <br />
              <em>learning journey.</em>
            </h1>
            <p>
              Publish lectures, curate videos, manage membership plans and
              support students.
            </p>
          </div>
        </div>
        <main className="auth-form-side">
          <Link className="auth-back" to="/">
            ← Back to website
          </Link>
          <div className="auth-card">
            <div className="eyebrow">
              <i /> AUTHORISED PERSONNEL
            </div>
            <h2>Admin sign in.</h2>
            <p>Use your provisioned administrator account.</p>
            <form onSubmit={doLogin}>
              <label>
                Email address
                <input
                  type="email"
                  required
                  value={login.email}
                  onChange={(e) =>
                    setLogin({ ...login, email: e.target.value })
                  }
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  value={login.password}
                  onChange={(e) =>
                    setLogin({ ...login, password: e.target.value })
                  }
                />
              </label>
              {error && <div className="form-error">{error}</div>}
              <button className="btn btn-gold auth-submit" disabled={busy}>
                Sign in <ShieldCheck size={16} />
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  const title = menu.find((x) => x[0] === section)?.[1] || "Overview";
  return (
    <div className="admin-app">
      <AdminNavigation
        menu={menu}
        user={user}
        section={section}
        setSection={setSection}
        notice={notice}
        setNotice={setNotice}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        logout={logout}
        title={title}
      />
      <main className="admin-content">
        {error && <div className="form-error global-alert">{error}</div>}
        {notice && <div className="form-success global-alert">{notice}</div>}
        {section === "overview" && (
          <>
            {data?.stats && (
              <div className="admin-stat-grid">
                {Object.entries(data.stats).map(([k, v]) => (
                  <div key={k}>
                    <span>{k.replace(/([A-Z])/g, " $1").toUpperCase()}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            )}
            <AdminPanel title="Today's recent payments">
              <DataTable
                rows={(data?.recentPayments || data?.payments || []).map(
                  (p) => ({
                    Student: p.user?.fullName || p.user?.email || "—",
                    Plan: p.plan?.name || p.planName || "—",
                    Offer: p.metadata?.isFree
                      ? `Free${p.metadata.offerName ? ` · ${p.metadata.offerName}` : ""}`
                      : p.metadata?.offerName
                        ? `${p.metadata.offerName}${p.metadata.couponCode ? ` · ${p.metadata.couponCode}` : ""}`
                        : p.metadata?.couponCode
                          ? p.metadata.couponCode
                          : "No offer",
                    Amount: `₹${Number(p.amount ?? p.amountPaise / 100 ?? 0).toLocaleString("en-IN")}`,
                    Discount: `₹${Number(p.metadata?.discountAmount ?? 0).toLocaleString("en-IN")}`,
                    Status: p.status,
                    Date: p.createdAt
                      ? new Date(p.createdAt).toLocaleDateString()
                      : "—",
                  }),
                )}
                emptyMessage="No payments today."
              />
            </AdminPanel>
            <AdminPanel title="Quick actions">
              <div className="quick-actions">
                <button onClick={() => setSection("lectures")}>
                  <Plus /> Add paid lecture
                </button>
                <button onClick={() => setSection("videos")}>
                  <Plus /> Add YouTube video
                </button>
                <button onClick={() => setSection("plans")}>
                  <Plus /> Create membership plan
                </button>
              </div>
            </AdminPanel>
          </>
        )}
        {section === "live-classes" && <LiveClassesManager />}
        {section === "lectures" && (
          <>
            <div className="admin-two-col paid-lecture-workspace">
              <AdminPanel title="Add a paid lecture">
                <p className="panel-help">
                  Upload a private Google Drive lecture. Keep the file
                  restricted to your server service account; do not use “Anyone
                  with the link”. Admins can always access every lecture.
                  Students need an active membership for premium content.
                </p>
                <form onSubmit={saveLecture} className="admin-form">
                  <label>
                    Lecture title
                    <input
                      required
                      value={lecture.title}
                      onChange={(e) =>
                        setLecture({ ...lecture, title: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      value={lecture.description}
                      onChange={(e) =>
                        setLecture({ ...lecture, description: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Category
                    <input
                      value={lecture.category}
                      onChange={(e) =>
                        setLecture({ ...lecture, category: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Duration in minutes
                    <input
                      type="number"
                      min="0"
                      value={lecture.durationMinutes}
                      onChange={(e) =>
                        setLecture({
                          ...lecture,
                          durationMinutes: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    Google Drive video link or file ID
                    <input
                      required
                      value={lecture.videoReference}
                      onChange={(e) =>
                        setLecture({
                          ...lecture,
                          videoReference: e.target.value,
                        })
                      }
                      placeholder="https://drive.google.com/file/d/…/view"
                    />
                  </label>
                  <label>
                    Thumbnail URL (optional)
                    <input
                      value={lecture.thumbnailUrl}
                      onChange={(e) =>
                        setLecture({ ...lecture, thumbnailUrl: e.target.value })
                      }
                    />
                  </label>
                  <label className="check-line">
                    <input
                      type="checkbox"
                      checked={lecture.isPremium}
                      onChange={(e) =>
                        setLecture({ ...lecture, isPremium: e.target.checked })
                      }
                    />{" "}
                    Premium content (active subscription required for students)
                  </label>
                  <label>
                    Content audience
                    <select
                      value={lecture.accessAudience}
                      onChange={(e) =>
                        setLecture({
                          ...lecture,
                          accessAudience: e.target.value,
                        })
                      }
                    >
                      <option value="everyone">Free / everyone</option>
                      <option value="registered">Registered students</option>
                      <option value="active_subscribers">
                        All active subscribers
                      </option>
                      <option value="membership_plans">
                        Selected membership plans only
                      </option>
                    </select>
                  </label>
                  {lecture.accessAudience === "membership_plans" && (
                    <fieldset className="plan-course-picker">
                      <legend>Allowed membership plans</legend>
                      {studentPlans.map((p) => (
                        <label key={p._id}>
                          <input
                            type="checkbox"
                            checked={lecture.allowedPlans.includes(p._id)}
                            onChange={(e) =>
                              setLecture({
                                ...lecture,
                                allowedPlans: e.target.checked
                                  ? [...lecture.allowedPlans, p._id]
                                  : lecture.allowedPlans.filter(
                                      (id) => id !== p._id,
                                    ),
                              })
                            }
                          />
                          {p.name}
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <label className="check-line">
                    <input
                      type="checkbox"
                      checked={lecture.isDemo}
                      onChange={(e) =>
                        setLecture({ ...lecture, isDemo: e.target.checked })
                      }
                    />{" "}
                    Demo lecture
                  </label>
                  <label className="check-line">
                    <input
                      type="checkbox"
                      checked={lecture.published}
                      onChange={(e) =>
                        setLecture({ ...lecture, published: e.target.checked })
                      }
                    />{" "}
                    Publish now
                  </label>
                  <fieldset className="lecture-study-material-fieldset">
                    <legend>Study material (optional)</legend>
                    <p className="panel-help">Attach a PDF to this paid lecture. You can add or remove materials later from Edit lecture.</p>
                    <label>
                      Study material title
                      <input value={lectureStudyMaterialTitle} onChange={(e) => setLectureStudyMaterialTitle(e.target.value)} placeholder="Leave blank to use file name" maxLength={120}/>
                    </label>
                    <label>
                      PDF study material
                      <input type="file" accept=".pdf,application/pdf" onChange={(e) => setLectureStudyMaterialFile(e.target.files?.[0] || null)}/>
                    </label>
                    {lectureStudyMaterialFile && <small className="field-help">Selected: {lectureStudyMaterialFile.name} ({(lectureStudyMaterialFile.size / (1024 * 1024)).toFixed(2)} MB)</small>}
                    {lectureStudyMaterialFile && <button type="button" className="btn btn-outline" onClick={() => setLectureStudyMaterialFile(null)}>Remove selected PDF</button>}
                  </fieldset>
                  <button className="btn btn-gold" disabled={busy}>
                    Create paid lecture {lectureStudyMaterialFile ? " + study material" : ""} <Plus size={15} />
                  </button>
                </form>
              </AdminPanel>
            </div>
            <div className="paid-lecture-catalog-section">
              <LectureCatalogManager
                lectures={rows}
                membershipPlans={studentPlans}
                onRefresh={() => load("lectures")}
              />
            </div>
          </>
        )}
        {section === "videos" && (
          <div className="admin-two-col">
            <AdminPanel title="Add a YouTube video">
              <p className="panel-help">
                Paste a public YouTube video, Shorts, or youtu.be link.
                Published videos appear on the website and open directly on
                YouTube for everyone—no subscription required.
              </p>
              <form onSubmit={saveVideo} className="admin-form">
                <label>
                  Video title
                  <input
                    required
                    maxLength="180"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="e.g. Market Structure Explained"
                  />
                </label>
                <label>
                  YouTube URL
                  <input
                    required
                    type="url"
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=…"
                  />
                </label>
                {form.url && !youtubeId(form.url) && (
                  <small className="field-warning">
                    This URL does not look like a standard YouTube video link.
                  </small>
                )}
                <label>
                  Description
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="What will viewers learn?"
                  />
                </label>
                <label>
                  Category
                  <input
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  />
                </label>
                <label>
                  Custom thumbnail URL (optional)
                  <input
                    type="url"
                    value={form.thumbnailUrl}
                    onChange={(e) =>
                      setForm({ ...form, thumbnailUrl: e.target.value })
                    }
                    placeholder="https://…"
                  />
                </label>
                <label className="check-line">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      setForm({ ...form, published: e.target.checked })
                    }
                  />{" "}
                  Publish to website
                </label>
                <button className="btn btn-gold" disabled={busy}>
                  Save YouTube video <Plus size={15} />
                </button>
              </form>
            </AdminPanel>
            <AdminPanel
              title={`Website video library · ${filteredVideos.length}/${rows.length}`}
            >
              <SearchInput
                label="Search YouTube videos"
                value={videoSearch}
                onChange={setVideoSearch}
                placeholder="Search title, category, URL or status"
              />
              <div className="admin-video-list">
                {filteredVideos.map((v) => (
                  <div className="admin-video-row" key={v._id}>
                    <img
                      src={
                        v.thumbnailUrl ||
                        (youtubeId(v.url)
                          ? `https://img.youtube.com/vi/${youtubeId(v.url)}/mqdefault.jpg`
                          : "")
                      }
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                    <div>
                      <b>{v.title}</b>
                      <small>
                        {v.category} · {v.published ? "Published" : "Draft"}
                      </small>
                      <a href={v.url} target="_blank" rel="noreferrer">
                        Open YouTube ↗
                      </a>
                    </div>
                    <button
                      title={v.published ? "Unpublish" : "Publish"}
                      aria-label={`${v.published ? "Unpublish" : "Publish"} ${v.title}`}
                      onClick={() =>
                        updateVideo(v, { published: !v.published })
                      }
                    >
                      {v.published ? <Check size={16} /> : <Plus size={16} />}
                    </button>
                    <button
                      title="Delete video"
                      aria-label={`Delete ${v.title}`}
                      onClick={() => deleteVideo(v)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                {!filteredVideos.length && (
                  <div className="empty-panel">
                    {rows.length
                      ? "No YouTube videos match your search."
                      : "No YouTube videos yet. Add your first video using the form."}
                  </div>
                )}
              </div>
            </AdminPanel>
          </div>
        )}
        {section === "plans" && (
          <div className="admin-two-col">
            <AdminPanel title={editingPlanId ? "Update membership plan" : "Create membership plan"}>
              <form onSubmit={savePlan} className="admin-form">
                <label>
                  Plan name
                  <input
                    required
                    maxLength="100"
                    value={plan.name}
                    onChange={(e) => setPlan({ ...plan, name: e.target.value })}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    maxLength="1000"
                    value={plan.description}
                    onChange={(e) =>
                      setPlan({ ...plan, description: e.target.value })
                    }
                  />
                </label>
                <label>
                  Price in INR
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={plan.priceRupees}
                    onChange={(e) =>
                      setPlan({ ...plan, priceRupees: e.target.value })
                    }
                  />
                </label>
                <label>
                  Duration (whole days)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={plan.durationDays}
                    onChange={(e) =>
                      setPlan({ ...plan, durationDays: e.target.value })
                    }
                  />
                </label>
                <label>
                  Features (one per line)
                  <textarea
                    value={plan.features}
                    onChange={(e) =>
                      setPlan({ ...plan, features: e.target.value })
                    }
                  />
                </label>
                <fieldset className="plan-course-picker">
                  <legend>Included courses (optional)</legend>
                  <p>
                    Select courses to restrict this plan to those courses. Leave
                    all unchecked to allow the full lecture library.
                  </p>
                  {planCourses
                    .filter((course) => course.status === "published")
                    .map((course) => (
                      <label key={course._id}>
                        <input
                          type="checkbox"
                          checked={plan.courseIds.includes(course._id)}
                          onChange={(e) =>
                            setPlan({
                              ...plan,
                              courseIds: e.target.checked
                                ? [...plan.courseIds, course._id]
                                : plan.courseIds.filter(
                                    (id) => id !== course._id,
                                  ),
                            })
                          }
                        />
                        {course.title}
                      </label>
                    ))}
                  {!planCourses.some(
                    (course) => course.status === "published",
                  ) && <small>No published courses available.</small>}
                </fieldset>
                <div className="plan-form-actions">
                  <button className="btn btn-gold" disabled={busy}>
                    {editingPlanId ? "Save plan changes" : "Create plan"} <Plus size={15} />
                  </button>
                  {editingPlanId && (
                    <button type="button" className="btn btn-outline" onClick={cancelPlanEdit}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </AdminPanel>
            <AdminPanel title="Current plans">
              <div className="plan-admin-list">
                {rows.map((p) => (
                  <div className="plan-admin-row" key={p._id}>
                    <div className="plan-admin-details">
                      <div className="plan-admin-heading">
                        <b>{p.name}</b>
                        <span className={`plan-status-pill ${p.isActive ? "active" : "inactive"}`}>
                          {p.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <strong className="plan-admin-price">
                        ₹{Number(p.price || 0).toLocaleString("en-IN")}
                        <span> / {p.durationDays} days</span>
                      </strong>
                      {p.description && <p>{p.description}</p>}
                      {p.courses?.length > 0 && (
                        <small className="plan-admin-includes">
                          Included courses:{" "}
                          {p.courses.map((course) => course.title).join(", ")}
                        </small>
                      )}
                      {!p.courses?.length && (
                        <small className="plan-admin-includes">Full lecture library</small>
                      )}
                    </div>
                    <div className="plan-admin-actions">
                      <button
                        className="plan-edit-button"
                        type="button"
                        disabled={busy}
                        onClick={() => startPlanEdit(p)}
                        aria-label={`Edit ${p.name}`}
                        title="Edit plan"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        className="plan-delete-button"
                        type="button"
                        disabled={busy}
                        onClick={() => deletePlan(p)}
                        aria-label={`Delete ${p.name}`}
                        title={
                          p.isActive ? "Remove plan from offers" : "Delete plan"
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
                {!rows.length && (
                  <div className="empty-panel compact-empty">
                    No membership plans have been created.
                  </div>
                )}
              </div>
            </AdminPanel>
          </div>
        )}
        {section === "admins" && (
          <div className="admin-two-col">
            <AdminPanel title={editingAdminId ? "Update admin details" : "Create admin account"}>
              <p className="panel-help">
                {editingAdminId
                  ? "Update this administrator's account details. Leave the password blank to keep the current password."
                  : "Create an administrator with access to the admin workspace. Only an admin or super admin can use this feature."}
              </p>
              <form onSubmit={createAdmin} className="admin-form">
                <label>
                  Full name
                  <input
                    required
                    minLength="2"
                    maxLength="100"
                    autoComplete="name"
                    value={newAdmin.fullName}
                    onChange={(e) =>
                      setNewAdmin({ ...newAdmin, fullName: e.target.value })
                    }
                  />
                </label>
                <label>
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={newAdmin.email}
                    onChange={(e) =>
                      setNewAdmin({ ...newAdmin, email: e.target.value })
                    }
                  />
                </label>
                <label>
                  Phone number (optional)
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10,15}"
                    maxLength="15"
                    value={newAdmin.mobile}
                    onChange={(e) =>
                      setNewAdmin({ ...newAdmin, mobile: e.target.value })
                    }
                    placeholder="10–15 digits"
                  />
                </label>
                <label>
                  {editingAdminId ? "New password (optional)" : "Temporary password"}
                  <input
                    type="password"
                    required={!editingAdminId}
                    minLength="8"
                    maxLength="128"
                    autoComplete={editingAdminId ? "off" : "new-password"}
                    value={newAdmin.password}
                    onChange={(e) =>
                      setNewAdmin({ ...newAdmin, password: e.target.value })
                    }
                    placeholder={editingAdminId ? "Leave blank to keep existing password" : ""}
                  />
                </label>
                {newAdmin.password && <div aria-live="polite" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 10px",fontSize:"12px"}}>
                  {[['length','At least 8 characters'],['uppercase','One uppercase letter'],['number','One number'],['symbol','One symbol']].map(([key,label]) => <span key={key} style={{color:newAdminPasswordRules[key]?'#22c55e':'#94a3b8'}}>{newAdminPasswordRules[key]?'✓':'○'} {label}</span>)}
                </div>}
                {editingAdminId && (
                  <label>
                    <input
                      type="checkbox"
                      checked={editingAdminActive}
                      onChange={(e) => setEditingAdminActive(e.target.checked)}
                    />{" "}
                    Account active
                  </label>
                )}
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="btn btn-gold" disabled={busy}>
                    {editingAdminId ? "Update admin" : "Create admin"} {editingAdminId ? <Edit3 size={15} /> : <Plus size={15} />}
                  </button>
                  {editingAdminId && (
                    <button type="button" className="btn" onClick={cancelEditAdmin} disabled={busy}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </AdminPanel>
            <AdminPanel title={`Admin accounts · ${rows.length}`}>
              <SearchInput
                label="Search admin accounts"
                value={adminSearch}
                onChange={setAdminSearch}
                placeholder="Search by name or email"
              />
              <DataTable
                className="account-table"
                rows={rows.map((admin) => ({
                  Name: admin.fullName || "—",
                  Email: admin.email,
                  Phone: admin.mobile || "—",
                  EmailVerified: admin.isEmailVerified ? "Yes" : "No",
                  Status: admin.isActive ? "Active" : "Disabled",
                  Created: admin.createdAt
                    ? new Date(admin.createdAt).toLocaleDateString()
                    : "—",
                  Actions: (
                    <div className="student-table-actions">
                      <button
                        type="button"
                        title="Update admin details"
                        aria-label={`Update ${admin.fullName || admin.email}`}
                        onClick={() => startEditAdmin(admin)}
                        disabled={busy}
                      >
                        <Edit3 size={15} />
                      </button>
                      {String(admin._id) !== String(user?._id) && (
                        <button
                          type="button"
                          className="danger"
                          title="Remove admin"
                          aria-label={`Remove ${admin.fullName || admin.email}`}
                          onClick={() => removeAdmin(admin)}
                          disabled={busy}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  ),
                }))}
                emptyMessage="No administrator accounts found."
              />
            </AdminPanel>
          </div>
        )}
        {section === "students" && (
          <StudentManager
            students={rows}
            busy={busy}
            includeDeleted={includeDeletedStudents}
            onToggleDeleted={(value) => {
              setIncludeDeletedStudents(value);
            }}
            onRefresh={() => load("students")}
          />
        )}
        {section === "payments" && (
          <>
            <AdminPanel title={`Paid payment history · ${rows.length}`}>
              <DataTable
                rows={rows.map((p) => ({
                  Student: p.user?.fullName || p.user?.email || "—",
                  "Student ID": (
                    <span className="student-id-pill-tag payment-history-student-id">
                      <span className="id-prefix">ID:</span>
                      <span className="id-value">{p.user?.studentId || `STU-${String(p.user?._id || "").slice(-10).toUpperCase()}` || "—"}</span>
                    </span>
                  ),
                  Email: p.user?.email || "—",
                  Plan: p.plan?.name || p.planName || "—",
                  Method: p.paymentMethod || p.gateway || "—",
                  Offer: p.metadata?.isFree
                    ? `Free${p.metadata.offerName ? ` · ${p.metadata.offerName}` : ""}`
                    : p.metadata?.offerName
                      ? `${p.metadata.offerName}${p.metadata.couponCode ? ` · ${p.metadata.couponCode}` : ""}`
                      : p.metadata?.couponCode
                        ? p.metadata.couponCode
                        : "No offer",
                  Amount: `${p.currency || "INR"} ${Number(p.amount ?? p.amountPaise / 100 ?? 0).toLocaleString("en-IN")}`,
                  Discount: `₹${Number(p.metadata?.discountAmount ?? 0).toLocaleString("en-IN")}`,
                  Proof: p.paymentScreenshot ? (
                    <a
                      href={p.paymentScreenshot}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                      style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 3, fontWeight: 600, color: "#3fc78a" }}
                    >
                      <ExternalLink size={12} /> View proof
                    </a>
                  ) : p.paymentMethod === "cash" ? (
                    "Cash"
                  ) : (
                    "—"
                  ),
                  Receipt: (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "4px 9px", fontSize: 11, display: "inline-flex", alignItems: "center", gap: 3, whiteSpace: "nowrap" }}
                      onClick={() => downloadReceiptPdf(p._id)}
                    >
                      <Download size={11} /> Bill PDF
                    </button>
                  ),
                  Status: "Paid",
                  Date: p.createdAt
                    ? new Date(p.createdAt).toLocaleDateString()
                    : "—",
                }))}
                emptyMessage="No paid transactions found."
              />
            </AdminPanel>
            {["admin", "super_admin"].includes(user?.role) ? (
              <AdminManualPayments />
            ) : (
              <AdminPanel title="Manual payment approvals">
                <p className="panel-help">
                  Only Admin and Super Admin accounts can approve or reject
                  cash/bank payment requests.
                </p>
              </AdminPanel>
            )}
          </>
        )}
        {section === "messages" && (
          <AdminPanel title={`Contact inbox · ${rows.length}`}>
            <ContactInbox messages={rows} onRefresh={() => load("messages")} />
          </AdminPanel>
        )}
        {section === "announcements" && (
          <AdminPanel
            title={
              editingAnnouncementId
                ? "Edit announcement"
                : "Announcement Management"
            }
          >
            <form
              className="admin-form admin-form-wide"
              onSubmit={sendAnnouncement}
            >
              <label>
                Title
                <input
                  required
                  value={announcement.title}
                  onChange={(e) =>
                    setAnnouncement({ ...announcement, title: e.target.value })
                  }
                />
              </label>
              <label>
                Message
                <textarea
                  required
                  rows={5}
                  value={announcement.content}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      content: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                Announcement type
                <select
                  value={announcement.type}
                  onChange={(e) =>
                    setAnnouncement({ ...announcement, type: e.target.value })
                  }
                >
                  <option value="general">General</option>
                  <option value="important">Important</option>
                  <option value="offer">Offer</option>
                  <option value="course_update">Course Update</option>
                  <option value="live_class">Live Class</option>
                  <option value="website_update">Website Update</option>
                </select>
              </label>
              <label>
                Audience
                <select
                  value={announcement.audience}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      audience: e.target.value,
                      plans: [],
                      selectedUsers: [],
                    })
                  }
                >
                  <option value="everyone">
                    Everyone (subscribed + non-subscribed)
                  </option>
                  <option value="subscribed">Active subscribers</option>
                  <option value="non_subscribed">Non-subscribed</option>
                  <option value="expired">Expired membership</option>
                  <option value="plan">Specific membership plan</option>
                  <option value="selected">Selected students by ID</option>
                </select>
              </label>
              {announcement.audience === "plan" && (
                <fieldset className="plan-course-picker">
                  <legend>Target membership plans</legend>
                  {offerPlans.map((p) => (
                    <label key={p._id}>
                      <input
                        type="checkbox"
                        checked={announcement.plans.includes(p._id)}
                        onChange={(e) =>
                          setAnnouncement({
                            ...announcement,
                            plans: e.target.checked
                              ? [...announcement.plans, p._id]
                              : announcement.plans.filter((id) => id !== p._id),
                          })
                        }
                      />
                      {p.name}
                    </label>
                  ))}
                </fieldset>
              )}
              {announcement.audience === "selected" && (
                <label>
                  Student IDs (comma-separated)
                  <input
                    value={announcement.selectedUsers.join(",")}
                    onChange={(e) =>
                      setAnnouncement({
                        ...announcement,
                        selectedUsers: e.target.value
                          .split(",")
                          .map((v) => v.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </label>
              )}
              <label>
                Banner image URL (optional)
                <input
                  type="url"
                  value={announcement.bannerUrl}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      bannerUrl: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                Optional CTA link
                <input
                  type="url"
                  value={announcement.link}
                  onChange={(e) =>
                    setAnnouncement({ ...announcement, link: e.target.value })
                  }
                />
              </label>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={announcement.channels.website}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      channels: {
                        ...announcement.channels,
                        website: e.target.checked,
                      },
                    })
                  }
                />{" "}
                Show on website
              </label>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={announcement.channels.email}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      channels: {
                        ...announcement.channels,
                        email: e.target.checked,
                      },
                    })
                  }
                />{" "}
                Send email to audience
              </label>
              <label>
                Publish date/time (optional)
                <input
                  type="datetime-local"
                  value={announcement.publishAt || ""}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      publishAt: e.target.value || null,
                      status: e.target.value ? "scheduled" : "published",
                    })
                  }
                />
              </label>
              <label>
                Expiry date/time (optional)
                <input
                  type="datetime-local"
                  value={announcement.expiresAt || ""}
                  onChange={(e) =>
                    setAnnouncement({
                      ...announcement,
                      expiresAt: e.target.value || null,
                    })
                  }
                />
              </label>
              <button
                type="button"
                className="btn btn-outline"
                disabled={busy}
                onClick={previewAnnouncement}
              >
                Preview audience
              </button>
              {announcementPreview !== null && (
                <p className="panel-help">
                  Eligible audience: <strong>{announcementPreview}</strong>{" "}
                  students
                </p>
              )}
              <button className="btn btn-gold" disabled={busy}>
                {editingAnnouncementId
                  ? "Update announcement"
                  : "Save announcement"}{" "}
                <Send size={15} />
              </button>
            </form>
            <div className="plan-admin-list">
              <h3>Announcement history · {rows.length}</h3>
              {rows.map((a) => (
                <div className="plan-admin-row" key={a._id}>
                  <div>
                    <b>{a.title}</b>
                    <small>
                      {a.audience} · {a.status} · Website{" "}
                      {a.channels?.website ? "ON" : "OFF"} · Email{" "}
                      {a.channels?.email ? "ON" : "OFF"}
                    </small>
                    <small>
                      {a.emailStatus} · {a.emailStats?.sent || 0} sent /{" "}
                      {a.emailStats?.failed || 0} failed
                    </small>
                  </div>
                  <div className="lecture-catalog-actions">
                    <button
                      type="button"
                      title="Edit announcement"
                      onClick={() => editAnnouncement(a)}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      title="Delete announcement"
                      onClick={() => deleteAnnouncement(a)}
                    >
                      <Trash2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => loadDeliveryLog(a)}
                    >
                      Delivery log
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={async () => {
                        try {
                          await apiRequest(
                            `/api/admin/announcements/manage/${a._id}/publish`,
                            { method: "POST" },
                          );
                          await load("announcements");
                          setNotice(
                            "Announcement published / failed email retry requested.",
                          );
                        } catch (e) {
                          setError(e.message);
                        }
                      }}
                    >
                      Publish / retry
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {deliveryAnnouncement && (
              <div className="plan-admin-list">
                <h3>Delivery log · {deliveryAnnouncement}</h3>
                <DataTable
                  rows={deliveryRows.map((d) => ({
                    Student: d.user?.fullName || "—",
                    Email: d.email,
                    Status: d.status,
                    Sent: d.sentAt ? new Date(d.sentAt).toLocaleString() : "—",
                    Error: d.error || "—",
                  }))}
                  emptyMessage="No email deliveries for this announcement."
                />
              </div>
            )}
          </AdminPanel>
        )}
        {section === "offers" && (
          <div className="admin-two-col">
            <AdminPanel
              title={
                editingOfferId
                  ? "Edit festival / special offer"
                  : "Create festival / special offer"
              }
            >
              <form className="admin-form" onSubmit={saveOffer}>
                <label>
                  Offer name
                  <input
                    required
                    value={offer.name}
                    onChange={(e) =>
                      setOffer({ ...offer, name: e.target.value })
                    }
                    placeholder="Diwali Special Offer"
                  />
                </label>
                <label>
                  Description
                  <textarea
                    value={offer.description}
                    onChange={(e) =>
                      setOffer({ ...offer, description: e.target.value })
                    }
                  />
                </label>
                <fieldset className="plan-course-picker">
                  <legend>Membership plans</legend>
                  {offerPlans.map((p) => (
                    <label key={p._id}>
                      <input
                        type="checkbox"
                        checked={offer.membershipPlans.includes(p._id)}
                        onChange={(e) =>
                          setOffer({
                            ...offer,
                            membershipPlans: e.target.checked
                              ? [...offer.membershipPlans, p._id]
                              : offer.membershipPlans.filter(
                                  (id) => id !== p._id,
                                ),
                          })
                        }
                      />
                      {p.name} · ₹{Number(p.price).toLocaleString("en-IN")}
                    </label>
                  ))}
                </fieldset>
                <label className="check-line">
                  <input
                    type="checkbox"
                    checked={offer.isFree}
                    onChange={(e) =>
                      setOffer({
                        ...offer,
                        isFree: e.target.checked,
                        discountType: "percentage",
                        discountValue: e.target.checked ? "100" : "",
                      })
                    }
                  />
                  Make this a free membership offer
                </label>
                {offer.isFree && (
                  <p className="panel-help">
                    Students will receive the selected membership immediately with no payment.
                  </p>
                )}
                {!offer.isFree && (
                  <>
                <label>
                  Discount type
                  <select
                    value={offer.discountType}
                    onChange={(e) =>
                      setOffer({ ...offer, discountType: e.target.value })
                    }
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed amount (₹)</option>
                  </select>
                </label>
                <label>
                  Discount value
                  <input
                    type="number"
                    min="0.01"
                    max={offer.discountType === "percentage" ? 100 : undefined}
                    step="0.01"
                    required
                    value={offer.discountValue}
                    onChange={(e) =>
                      setOffer({ ...offer, discountValue: e.target.value })
                    }
                  />
                </label>
                </>
                )}
                <label>
                  Coupon code (optional)
                  <input
                    value={offer.couponCode}
                    onChange={(e) =>
                      setOffer({
                        ...offer,
                        couponCode: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </label>
                <label>
                  Audience
                  <select
                    value={offer.audience}
                    onChange={(e) =>
                      setOffer({ ...offer, audience: e.target.value })
                    }
                  >
                    <option value="all">All eligible</option>
                    <option value="new_students">New students only</option>
                    <option value="existing_students">Existing students</option>
                  </select>
                </label>
                <label>
                  Limited to number of students (optional)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Example: 100"
                    value={offer.usageLimit}
                    onChange={(e) =>
                      setOffer({ ...offer, usageLimit: e.target.value })
                    }
                  />
                </label>
                <label>
                  Per student usage limit
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={offer.perStudentLimit}
                    onChange={(e) =>
                      setOffer({ ...offer, perStudentLimit: e.target.value })
                    }
                  />
                </label>
                <label>
                  Flash offer duration
                  <select
                    value={offer.durationPreset}
                    onChange={(e) => setOffer({ ...offer, durationPreset: e.target.value })}
                  >
                    <option value="custom">Custom dates / no timed limit</option>
                    <option value="5">5 minutes</option>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="1440">24 hours</option>
                    <option value="minute-custom">Custom number of minutes</option>
                  </select>
                </label>
                {offer.durationPreset === "minute-custom" && (
                  <label>
                    Duration in minutes
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      placeholder="Example: 10"
                      value={offer.durationCustom}
                      onChange={(e) => setOffer({ ...offer, durationCustom: e.target.value })}
                    />
                  </label>
                )}
                {offer.durationPreset === "custom" && (
                  <>
                    <label>
                      Start date/time
                      <input
                        type="datetime-local"
                        required
                        value={offer.startAt}
                        onChange={(e) =>
                          setOffer({ ...offer, startAt: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      End date/time
                      <input
                        type="datetime-local"
                        required
                        value={offer.endAt}
                        onChange={(e) =>
                          setOffer({ ...offer, endAt: e.target.value })
                        }
                      />
                    </label>
                  </>
                )}
                <button className="btn btn-gold" disabled={busy}>
                  {editingOfferId ? "Save offer changes" : "Create offer"}{" "}
                  <Plus size={15} />
                </button>
              </form>
            </AdminPanel>
            <AdminPanel title={`Offers · ${offers.length}`}>
              <div className="plan-admin-list">
                {offers.map((o) => (
                  <div className="plan-admin-row" key={o._id}>
                    <div>
                      <b>{o.name}</b>
                      <small>
                        {o.isFree ? "FREE MEMBERSHIP" : o.discountType === "percentage"
                          ? `${o.discountValue}% OFF`
                          : `₹${o.discountValue} OFF`}{" "}
                        · {o.status} · ${o.couponCode || "No coupon"}
                      </small>
                      <small>
                        {o.membershipPlans?.map((p) => p.name).join(", ")}
                      </small>
                      {o.usageLimit ? (
                        <small>
                          Limited offer: {Math.max(0, Number(o.usageLimit) - Number(o.usageCount || 0))} of {o.usageLimit} student slots remaining
                        </small>
                      ) : (
                        <small>Unlimited number of students</small>
                      )}
                      {o.durationMinutes ? (
                        <small className="offer-flash-duration">
                          Flash offer · {o.durationMinutes >= 1440
                            ? `${Math.round(o.durationMinutes / 1440)} day(s)`
                            : o.durationMinutes >= 60
                              ? `${Math.round(o.durationMinutes / 60)} hour(s)`
                              : `${o.durationMinutes} minute(s)`} · Ends {new Date(o.endAt).toLocaleString()}
                        </small>
                      ) : (
                        <small>Ends {o.endAt ? new Date(o.endAt).toLocaleString() : "on scheduled date"}</small>
                      )}
                      <small>
                        {new Date(o.startAt).toLocaleString()} –{" "}
                        {new Date(o.endAt).toLocaleString()}
                      </small>
                    </div>
                    <div className="lecture-catalog-actions">
                      <button
                        type="button"
                        title="Edit offer"
                        onClick={() => editOffer(o)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        title={
                          o.status === "disabled"
                            ? "Enable offer"
                            : "Disable offer"
                        }
                        onClick={() => toggleOffer(o)}
                      >
                        {o.status === "disabled" ? (
                          <Check size={15} />
                        ) : (
                          <X size={15} />
                        )}
                      </button>
                      <button
                        className="plan-delete-button"
                        type="button"
                        onClick={() => deleteOffer(o)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
                {!offers.length && (
                  <div className="empty-panel compact-empty">
                    No offers created yet.
                  </div>
                )}
              </div>
            </AdminPanel>
          </div>
        )}
        {section === "export" && (
          <AdminPanel title="Export complete student records to Excel">
            <p className="panel-help">
              Choose filters below to export exactly the student category you need.
              The workbook includes profiles, subscriptions, payments, learning progress,
              ratings, offers, and a summary. Passwords, tokens, and secret credentials are excluded.
            </p>
            <div className="export-filter-grid">
              <label>
                Search student
                <input
                  type="search"
                  placeholder="Name, email, or mobile"
                  value={exportFilters.search}
                  onChange={(e) =>
                    setExportFilters({ ...exportFilters, search: e.target.value })
                  }
                />
              </label>
              <label>
                Subscription status
                <select
                  value={exportFilters.subscriptionStatus}
                  onChange={(e) =>
                    setExportFilters({
                      ...exportFilters,
                      subscriptionStatus: e.target.value,
                    })
                  }
                >
                  <option value="">All</option>
                  <option value="active">Active subscribers</option>
                  <option value="non_subscribed">Non-subscribers</option>
                  <option value="expired">Expired members</option>
                </select>
              </label>
              <label>
                Membership plan
                <select
                  value={exportFilters.planId}
                  onChange={(e) =>
                    setExportFilters({
                      ...exportFilters,
                      planId: e.target.value,
                    })
                  }
                >
                  <option value="">All plans</option>
                  {studentPlans.map((p) => (
                    <option value={p._id} key={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Email verification
                <select
                  value={exportFilters.verified}
                  onChange={(e) =>
                    setExportFilters({
                      ...exportFilters,
                      verified: e.target.value,
                    })
                  }
                >
                  <option value="">All</option>
                  <option value="true">Verified</option>
                  <option value="false">Unverified</option>
                </select>
              </label>
              <label>
                Account status
                <select
                  value={exportFilters.accountStatus}
                  onChange={(e) =>
                    setExportFilters({
                      ...exportFilters,
                      accountStatus: e.target.value,
                    })
                  }
                >
                  <option value="">All</option>
                  <option value="active">Active accounts</option>
                  <option value="inactive">Inactive accounts</option>
                  <option value="deleted">Deleted / deactivated accounts</option>
                </select>
              </label>
              <label>
                Payment status
                <select
                  value={exportFilters.paymentStatus}
                  onChange={(e) =>
                    setExportFilters({
                      ...exportFilters,
                      paymentStatus: e.target.value,
                    })
                  }
                >
                  <option value="">All payment statuses</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                  <option value="manual_pending">Manual approval pending</option>
                  <option value="manual_rejected">Manual rejected</option>
                </select>
              </label>
              <label>
                Registered from
                <input
                  type="date"
                  value={exportFilters.from}
                  onChange={(e) =>
                    setExportFilters({ ...exportFilters, from: e.target.value })
                  }
                />
              </label>
              <label>
                Registered to
                <input
                  type="date"
                  value={exportFilters.to}
                  onChange={(e) =>
                    setExportFilters({ ...exportFilters, to: e.target.value })
                  }
                />
              </label>
              <div className="export-filter-actions">
                <button
                  className="btn btn-gold"
                  type="button"
                  disabled={exportBusy}
                  onClick={exportStudents}
                >
                  {exportBusy ? "Generating Excel…" : "Download filtered workbook"}{" "}
                  <ClipboardList size={15} />
                </button>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => setExportFilters({
                    subscriptionStatus: "",
                    planId: "",
                    verified: "",
                    accountStatus: "",
                    search: "",
                    paymentStatus: "",
                    from: "",
                    to: "",
                  })}
                >
                  Clear filters
                </button>
              </div>
            </div>
          </AdminPanel>
        )}
        {section === "courses" && (
          <CoursePlaylistEditor
            courses={rows}
            lectures={playlistLectures}
            categories={courseCategories}
            membershipPlans={studentPlans}
            busy={busy}
            onSave={saveCourse}
            onUpdate={updateCourse}
            onDelete={deleteCourse}
          />
        )}
        {section === "site-content" && <SiteContentManager />}
        {section === "audit" && (
          <AdminPanel title="Audit log">
            <DataTable
              rows={rows.map((l) => ({
                Action: l.action,
                Target: l.targetType,
                TargetId: l.targetId,
                Date: new Date(l.createdAt).toLocaleString(),
              }))}
            />
          </AdminPanel>
        )}
      </main>
    </div>
  );
}
function AdminPanel({ title, children }) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-title">
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}
function DataTable({
  rows,
  emptyMessage = "No records to display yet.",
  className = "",
}) {
  if (!rows?.length)
    return <div className="empty-panel compact-empty">{emptyMessage}</div>;
  const cols = Object.keys(rows[0]);
  const preferredWidths = {
    Name: "18%",
    Email: "22%",
    Phone: "13%",
    Verified: "11%",
    EmailVerified: "16%",
    Status: "11%",
    Subscription: "13%",
    Plan: "12%",
    Created: "14%",
    Actions: "10%",
  };
  const adminWidths = {
    Name: "20%",
    Email: "24%",
    Phone: "14%",
    EmailVerified: "16%",
    Status: "12%",
    Created: "14%",
    Actions: "10%",
  };
  const studentWidths = {
    "Student ID": "19%",
    Name: "16%",
    Email: "20%",
    Phone: "10%",
    Verified: "8%",
    Status: "9%",
    Subscription: "10%",
    Plan: "8%",
  };
  const widths = cols.includes("EmailVerified")
    ? adminWidths
    : cols.includes("Student ID")
      ? studentWidths
      : preferredWidths;
  return (
    <div className={`data-table ${className}`}>
      <table>
        <colgroup>
          {cols.map((column) => (
            <col
              key={column}
              style={{ width: widths[column] || `${100 / cols.length}%` }}
            />
          ))}
        </colgroup>
        <thead>
          <tr>
            {cols.map((column) => (
              <th key={column} scope="col">
                {column.replace(/([a-z])([A-Z])/g, "$1 $2")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {cols.map((column) => {
                const val = row[column];
                const isNode = React.isValidElement(val);
                return (
                  <td key={column} title={!isNode && val != null ? String(val) : undefined}>
                    {val != null && val !== "" ? val : "—"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function SearchInput({ label, value, onChange, placeholder }) {
  return (
    <label className="admin-list-search">
      <Search size={16} />
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}
