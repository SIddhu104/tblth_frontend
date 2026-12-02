import React, { useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  ExternalLink,
  Image,
  Plus,
  RefreshCw,
  Search,
  Upload,
  User,
  X,
} from "lucide-react";
import { apiRequest } from "../services/api.js";
import "../styles/components/AdminManualPayments.css";

export default function AdminManualPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerPhoneBusy, setOwnerPhoneBusy] = useState(false);

  // Direct cash activation by owner
  const [showDirectModal, setShowDirectModal] = useState(false);
  const [plans, setPlans] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [directForm, setDirectForm] = useState({
    userId: "",
    planId: "",
    amount: "",
    reference: "",
    adminNotes: "",
  });
  const [directFile, setDirectFile] = useState(null);
  const [directBusy, setDirectBusy] = useState(false);

  // Proof screenshot per pending payment approval
  const [approvalFiles, setApprovalFiles] = useState({});

  const formatStudentId = (u) => {
    if (!u) return "—";
    if (u.studentId) return u.studentId;
    const rawId = String(u._id || u.id || "");
    return rawId ? `STU-${rawId.slice(-10).toUpperCase()}` : "—";
  };

  const filteredStudents = useMemo(() => {
    const q = studentSearchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const sId = formatStudentId(s).toLowerCase();
      const rawId = String(s._id || "").toLowerCase();
      const name = String(s.fullName || "").toLowerCase();
      const email = String(s.email || "").toLowerCase();
      const mobile = String(s.mobile || "").toLowerCase();
      return (
        sId.includes(q) ||
        rawId.includes(q) ||
        name.includes(q) ||
        email.includes(q) ||
        mobile.includes(q)
      );
    });
  }, [students, studentSearchQuery]);

  const selectedStudent = useMemo(() => {
    return students.find((s) => s._id === directForm.userId) || null;
  }, [students, directForm.userId]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [paymentsRes, plansRes, usersRes] = await Promise.all([
        apiRequest("/api/admin/payments/manual-pending"),
        apiRequest("/api/subscriptions/plans"),
        apiRequest("/api/admin/users?role=student&limit=100").catch(() => ({
          data: { users: [] },
        })),
      ]);
      setPayments((paymentsRes.data || paymentsRes).payments || []);
      setPlans((plansRes.data || plansRes).plans || []);
      setStudents((usersRes.data || usersRes).users || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    apiRequest("/api/site-content/cash", { noRefresh: true })
      .then((res) => {
        const data = res.data || res;
        setOwnerPhone(data.ownerPhone || "");
      })
      .catch(() => {});
  }, []);

  const saveOwnerPhone = async (e) => {
    e.preventDefault();
    setOwnerPhoneBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest("/api/admin/site-content/cash", {
        method: "PUT",
        body: { ownerPhone: ownerPhone.trim() },
      });
      const data = response.data || response;
      setOwnerPhone(data.ownerPhone || "");
      setNotice(response.message || "Cash owner phone number updated.");
    } catch (err) {
      setError(err.message || "Could not update the owner phone number.");
    } finally {
      setOwnerPhoneBusy(false);
    }
  };

  const handlePlanSelect = (selectedPlanId) => {
    const selectedPlan = plans.find((p) => p._id === selectedPlanId);
    setDirectForm((prev) => ({
      ...prev,
      planId: selectedPlanId,
      amount: selectedPlan ? String(selectedPlan.price) : prev.amount,
    }));
  };

  const handleDirectCashSubmit = async (e) => {
    e.preventDefault();
    if (!directForm.userId) {
      setError("Select a student or provide their email.");
      return;
    }
    if (!directForm.planId) {
      setError("Select a membership plan to activate.");
      return;
    }

    setDirectBusy(true);
    setError("");
    setNotice("");

    try {
      const formData = new FormData();
      formData.set("userId", directForm.userId);
      formData.set("planId", directForm.planId);
      if (directForm.amount) formData.set("amount", directForm.amount);
      if (directForm.reference) formData.set("reference", directForm.reference);
      if (directForm.adminNotes)
        formData.set("adminNotes", directForm.adminNotes);
      if (directFile) formData.set("screenshot", directFile);

      const response = await apiRequest("/api/admin/payments/activate-cash", {
        method: "POST",
        body: formData,
      });

      setNotice(
        response.message ||
          "Cash membership activated successfully with payment proof.",
      );
      setShowDirectModal(false);
      setDirectForm({
        userId: "",
        planId: "",
        amount: "",
        reference: "",
        adminNotes: "",
      });
      setDirectFile(null);
      await load();
    } catch (err) {
      setError(err.message || "Could not activate cash membership.");
    } finally {
      setDirectBusy(false);
    }
  };

  const handleApprovalFileChange = (paymentId, file) => {
    setApprovalFiles((prev) => ({ ...prev, [paymentId]: file }));
  };

  const approve = async (p) => {
    const file = approvalFiles[p._id];
    const confirmMsg = file
      ? `Confirm receipt of ₹${Number(p.amount).toLocaleString("en-IN")} with screenshot proof for ${p.user?.fullName || p.user?.email}?`
      : `Confirm receipt of ₹${Number(p.amount).toLocaleString("en-IN")} from ${p.user?.fullName || p.user?.email}? Membership will be activated.`;

    if (!window.confirm(confirmMsg)) return;

    setBusyId(p._id);
    setError("");
    setNotice("");

    try {
      let body;
      if (file) {
        const formData = new FormData();
        formData.set("screenshot", file);
        body = formData;
      }

      const r = await apiRequest(
        `/api/admin/payments/${p._id}/approve-manual`,
        {
          method: "POST",
          body,
        },
      );

      setNotice(r.message || "Payment approved and membership activated.");
      setApprovalFiles((prev) => {
        const next = { ...prev };
        delete next[p._id];
        return next;
      });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId("");
    }
  };

  const reject = async (p) => {
    if (
      !window.confirm(
        `Reject this ${p.paymentMethod} payment request from ${p.user?.fullName || p.user?.email}?`,
      )
    )
      return;
    setBusyId(p._id);
    setError("");
    setNotice("");
    try {
      const r = await apiRequest(`/api/admin/payments/${p._id}/reject-manual`, {
        method: "POST",
      });
      setNotice(r.message || "Payment request rejected.");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="admin-manual-payments">
      <header>
        <div>
          <h3>Cash & Manual Payment Approvals</h3>
          <p className="admin-manual-subtitle">
            Activate plans for cash customers, upload payment proof screenshots,
            and approve pending requests.
          </p>
        </div>
        <div className="admin-manual-header-actions">
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => setShowDirectModal(true)}
          >
            <Plus size={15} /> Activate Cash Membership
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </header>

      <form className="manual-owner-phone-settings" onSubmit={saveOwnerPhone}>
        <label>
          Academy owner phone number for cash payments
          <input
            type="tel"
            value={ownerPhone}
            maxLength={30}
            onChange={(e) => setOwnerPhone(e.target.value)}
            placeholder="e.g. +91 98765 43210"
          />
        </label>
        <button className="btn btn-outline" type="submit" disabled={ownerPhoneBusy}>
          {ownerPhoneBusy ? "Saving…" : "Save Phone Number"}
        </button>
      </form>

      {notice && <p className="manual-payments-notice">{notice}</p>}
      {error && <p className="manual-payments-error">{error}</p>}

      {/* Direct Cash Plan Activation Modal */}
      {showDirectModal && (
        <div className="direct-cash-modal-backdrop">
          <div className="direct-cash-modal" role="dialog" aria-modal="true">
            <div className="direct-cash-modal-header">
              <div>
                <span className="eyebrow">
                  <i /> OWNER CASH ACTIVATION
                </span>
                <h4>Activate Plan for Cash Customer</h4>
              </div>
              <button
                type="button"
                className="direct-cash-modal-close"
                onClick={() => setShowDirectModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="direct-cash-help">
              Use this when a customer asks to pay in cash and pays you
              directly. Select the student, their plan, and upload a screenshot
              or photo of the payment/cash receipt as proof.
            </p>

            <form
              onSubmit={handleDirectCashSubmit}
              className="direct-cash-form"
            >
              <label>
                Search by Student ID, Name or Email
                <div className="student-search-input-wrapper">
                  <Search size={15} className="student-search-icon" />
                  <input
                    type="text"
                    value={studentSearchQuery}
                    onChange={(e) => setStudentSearchQuery(e.target.value)}
                    placeholder="e.g. STU-1234, John, student@gmail.com..."
                    className="student-search-input"
                  />
                  {studentSearchQuery && (
                    <button
                      type="button"
                      className="student-search-clear"
                      onClick={() => setStudentSearchQuery("")}
                      title="Clear search"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </label>

              <label>
                Select Student Account ({filteredStudents.length} matching)
                <select
                  required
                  value={directForm.userId}
                  onChange={(e) =>
                    setDirectForm((prev) => ({
                      ...prev,
                      userId: e.target.value,
                    }))
                  }
                >
                  <option value="">— Select student account —</option>
                  {filteredStudents.map((s) => {
                    const sid = formatStudentId(s);
                    return (
                      <option key={s._id} value={s._id}>
                        [{sid}] {s.fullName || "Student"} ({s.email})
                      </option>
                    );
                  })}
                </select>
              </label>

              {selectedStudent && (
                <div className="selected-student-card">
                  <div className="selected-student-header">
                    <div>
                      <strong>{selectedStudent.fullName || "Student"}</strong>
                      <span className="selected-student-id">
                        {formatStudentId(selectedStudent)}
                      </span>
                    </div>
                  </div>
                  <div className="selected-student-details">
                    <span>
                      Email: <b>{selectedStudent.email}</b>
                    </span>
                    {selectedStudent.mobile && (
                      <span>
                        Mobile: <b>{selectedStudent.mobile}</b>
                      </span>
                    )}
                  </div>
                </div>
              )}

              <label>
                Membership Plan
                <select
                  required
                  value={directForm.planId}
                  onChange={(e) => handlePlanSelect(e.target.value)}
                >
                  <option value="">— Select membership plan —</option>
                  {plans.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} · {p.durationDays} Days (₹
                      {Number(p.price).toLocaleString("en-IN")})
                    </option>
                  ))}
                </select>
              </label>

              <div className="direct-cash-row">
                <label>
                  Cash Amount Received (₹)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={directForm.amount}
                    onChange={(e) =>
                      setDirectForm((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
                    }
                    placeholder="e.g. 999"
                  />
                </label>
                <label>
                  Reference / Receipt Number
                  <input
                    type="text"
                    maxLength={100}
                    value={directForm.reference}
                    onChange={(e) =>
                      setDirectForm((prev) => ({
                        ...prev,
                        reference: e.target.value,
                      }))
                    }
                    placeholder="e.g. Cash received by owner"
                  />
                </label>
              </div>

              <label className="direct-cash-file-field">
                Payment Proof Screenshot (Receipt / Photo)
                <div className="proof-upload-box">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setDirectFile(e.target.files?.[0] || null)}
                  />
                  {directFile ? (
                    <span className="file-chosen-tag">
                      <Image size={14} /> {directFile.name} (
                      {(directFile.size / 1024).toFixed(1)} KB)
                    </span>
                  ) : (
                    <small>
                      Attach JPG, PNG, WEBP, or PDF proof screenshot
                    </small>
                  )}
                </div>
              </label>

              <label>
                Admin Notes (Internal)
                <textarea
                  rows={2}
                  maxLength={500}
                  value={directForm.adminNotes}
                  onChange={(e) =>
                    setDirectForm((prev) => ({
                      ...prev,
                      adminNotes: e.target.value,
                    }))
                  }
                  placeholder="Optional notes regarding this cash transaction"
                />
              </label>

              <div className="direct-cash-modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowDirectModal(false)}
                  disabled={directBusy}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-gold"
                  disabled={directBusy}
                >
                  <Banknote size={15} />{" "}
                  {directBusy
                    ? "Activating & Uploading…"
                    : "Activate Plan & Record Cash"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pending Manual / Cash Requests */}
      <div className="manual-payments-section">
        <h4>Pending Customer Requests ({payments.length})</h4>
        {loading ? (
          <p>Loading pending requests…</p>
        ) : payments.length ? (
          <div className="manual-payments-list">
            {payments.map((p) => (
              <article key={p._id} className="manual-payment-item">
                <div className="manual-payments-info">
                  <div className="manual-item-heading">
                    <strong>{p.user?.fullName || "Student"}</strong>
                    <span className="manual-student-id-badge" title={`Student ID: ${formatStudentId(p.user)}`}>
                      <span className="id-prefix">STUDENT ID:</span>
                      <b className="id-value">{formatStudentId(p.user)}</b>
                    </span>
                    <span className={`method-badge ${p.paymentMethod}`}>
                      {p.paymentMethod?.toUpperCase()}
                    </span>
                  </div>
                  <span>Email: {p.user?.email || "—"}</span>
                  {p.user?.mobile && <span>Mobile: {p.user.mobile}</span>}
                  <span>
                    Plan: <b>{p.plan?.name || "Membership"}</b> · ₹
                    {Number(p.amount).toLocaleString("en-IN")} {p.currency}
                  </span>
                  <span>
                    Requested: {new Date(p.createdAt).toLocaleString("en-IN")}
                  </span>
                  {p.manualReference && (
                    <span className="ref-line">
                      Note/Ref: {p.manualReference}
                    </span>
                  )}
                  {p.paymentScreenshot && (
                    <a
                      className="proof-link-badge"
                      href={p.paymentScreenshot}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={13} /> View Attached Proof
                    </a>
                  )}
                </div>

                <div className="manual-approval-controls">
                  <label className="attach-proof-label">
                    <span>
                      <Upload size={13} /> Attach Payment Proof Screenshot
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        handleApprovalFileChange(
                          p._id,
                          e.target.files?.[0] || null,
                        )
                      }
                    />
                    {approvalFiles[p._id] && (
                      <small className="selected-filename">
                        ✓ {approvalFiles[p._id].name}
                      </small>
                    )}
                  </label>

                  <div className="manual-payments-actions">
                    <button
                      type="button"
                      className="btn btn-gold"
                      disabled={busyId === p._id}
                      onClick={() => approve(p)}
                    >
                      {busyId === p._id ? "Working…" : "Approve & Activate"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      disabled={busyId === p._id}
                      onClick={() => reject(p)}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel compact-empty">
            No pending cash or bank transfer requests.
          </div>
        )}
      </div>
    </section>
  );
}
