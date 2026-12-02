import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2, CreditCard, LockKeyhole, ShieldCheck, Smartphone, Banknote } from 'lucide-react';
import { apiRequest, getCachedUser } from '../services/api.js';
import '../styles/pages/CheckoutPage.css';

const responseData = response => response.data || response;

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-razorpay-checkout]');
    if (existingScript) {
      existingScript.addEventListener('load', resolve, { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Could not load Razorpay checkout.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.dataset.razorpayCheckout = 'true';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load Razorpay checkout.'));
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const user = getCachedUser();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState('');
  const [couponCode,setCouponCode]=useState('');
  const [pricing,setPricing]=useState(null);
  const [couponMessage,setCouponMessage]=useState('');
  const [appliedCouponCode,setAppliedCouponCode]=useState('');
  const [couponBusy,setCouponBusy]=useState(false);
  const [paymentMethod,setPaymentMethod]=useState('card');
  const [manualReference,setManualReference]=useState('');
  const [ownerPhone,setOwnerPhone]=useState('');
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const payLock=useRef(false);
  const idempotencyKeyRef=useRef('');

  useEffect(() => {
    if (user) {
      apiRequest('/api/subscriptions/me', { noRefresh: true })
        .then(res => {
          const sub = responseData(res)?.subscription;
          if (sub?.status === 'active' && new Date(sub.endDate) > new Date()) {
            setCurrentSubscription(sub);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    idempotencyKeyRef.current = '';
    let active = true;
    apiRequest('/api/subscriptions/plans', { noRefresh: true })
      .then(response => {
        const plans = responseData(response).plans || [];
        const selectedPlan = plans.find(item => item._id === planId);
        if (!selectedPlan) throw new Error('This membership plan is unavailable.');
        if (active) { setPlan(selectedPlan); if(user?.isEmailVerified) apiRequest('/api/payments/offer-preview',{method:'POST',body:JSON.stringify({planId})}).then(r=>{if(active)setPricing(responseData(r))}).catch(()=>{}); }
      })
      .catch(requestError => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [planId]);

  useEffect(() => {
    let active = true;
    apiRequest('/api/site-content/cash', { noRefresh: true })
      .then(response => {
        const data = responseData(response);
        if (active) setOwnerPhone(String(data?.ownerPhone || '').trim());
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);


  const resendVerification = async () => {
    if (!user?.email) return;
    setVerificationBusy(true); setVerificationMessage('');
    try {
      const result = await apiRequest('/api/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email: user.email }) });
      setVerificationMessage(result.message || 'If your email is unverified, a verification link has been sent.');
    } catch (e) { setVerificationMessage(e.message || 'Could not send verification email.'); }
    finally { setVerificationBusy(false); }
  };

  const applyCoupon=async()=>{if(!user){navigate('/login',{state:{from:`/checkout/${planId}`}});return;}idempotencyKeyRef.current='';setCouponBusy(true);setCouponMessage('');try{const r=await apiRequest('/api/payments/offer-preview',{method:'POST',body:JSON.stringify({planId,couponCode:couponCode.trim()||undefined})});const d=responseData(r);setPricing(d);setAppliedCouponCode(d.offer?couponCode.trim():'');setCouponMessage(d.offer?`Offer applied: ${d.offer.name}`:d.message||'No offer available.');}catch(e){setPricing(null);setAppliedCouponCode('');setCouponMessage(e.message);}finally{setCouponBusy(false)}};

  const pay = async () => {
    if (!user) { navigate('/login', { state: { from: `/checkout/${planId}` } }); return; }
    if (payLock.current) return;
    payLock.current = true;
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID().replace(/-/g, '');
    setBusy(true); setError(''); setSuccess('');
    try {
      if (paymentMethod === 'cash') {
        const manualResponse = await apiRequest('/api/payments/manual-request', {
          method: 'POST', headers: { 'Idempotency-Key': idempotencyKeyRef.current },
          body: JSON.stringify({ planId, paymentMethod, couponCode: appliedCouponCode || undefined, reference: manualReference.trim() || undefined }),
        });
        const manualData = responseData(manualResponse);
        if (manualData?.freeCheckout) {
          setPricing({ offer: manualData.offer, originalPrice: plan?.price, discountAmount: plan?.price, finalPrice: 0 });
        }
        setSuccess(manualResponse.message || 'Payment request submitted. Membership will activate after admin confirmation.');
        idempotencyKeyRef.current = ''; payLock.current = false; setBusy(false);
        return;
      }
      const orderResponse = await apiRequest('/api/payments/create-order', {
        method: 'POST', headers: { 'Idempotency-Key': idempotencyKeyRef.current },
        body: JSON.stringify({ planId, paymentMethod, couponCode: appliedCouponCode || undefined }),
      });
      const order = responseData(orderResponse);
      if (order.originalPrice !== undefined || order.finalPrice !== undefined) {
        setPricing({ offer: order.offer, originalPrice: order.originalPrice, discountAmount: order.discountAmount, finalPrice: order.finalPrice });
      }
      if (order.freeCheckout) {
        setSuccess(orderResponse.message || order.message || 'Free membership activated. The lecture library is unlocked.');
        idempotencyKeyRef.current = '';
        payLock.current = false;
        setBusy(false);
        return;
      }
      if (!order.orderId || !order.keyId || !order.paymentId) throw new Error('The payment service returned an incomplete checkout order.');
      await loadRazorpay();
      const checkout = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency,
        name: 'Trade Be Like Trojan Horse', description: order.planName, order_id: order.orderId,
        prefill: { name: user.fullName || user.name || '', email: user.email || '' }, notes: { planId },
        theme: { color: '#b27a00' },
        method: paymentMethod === 'card' ? { card: true, upi: false, netbanking: false, wallet: false } : { card: false, upi: true, netbanking: false, wallet: false },
        handler: async paymentResponse => {
          try {
            await apiRequest('/api/payments/verify', { method: 'POST', body: JSON.stringify({ paymentId: order.paymentId, razorpayOrderId: paymentResponse.razorpay_order_id, razorpayPaymentId: paymentResponse.razorpay_payment_id, razorpaySignature: paymentResponse.razorpay_signature }) });
            setSuccess('Payment verified. Your membership is active and the lecture library is unlocked.');
            idempotencyKeyRef.current = '';
          } catch (verificationError) { try { const statusResponse=await apiRequest(`/api/payments/status/${order.paymentId}`); const statusData=responseData(statusResponse); if(statusData.payment?.status==='paid'&&statusData.payment.subscription){setSuccess('Payment confirmed by the server. Your membership is active.');idempotencyKeyRef.current='';} else setError(`${verificationError.message} Payment status: ${statusData.payment?.status||'unknown'}. If money was deducted, do not pay again; contact support.`);} catch {setError(`${verificationError.message} If money was deducted, do not pay again until payment status is checked.`);} }
          finally { setBusy(false); payLock.current = false; }
        },
        modal: { ondismiss: () => { idempotencyKeyRef.current = ''; setBusy(false); payLock.current = false; } },
      });
      checkout.on('payment.failed', failure => { idempotencyKeyRef.current = ''; setError(failure.error?.description || 'Payment failed. You can try again.'); setBusy(false); payLock.current = false; });
      checkout.open();
    } catch (requestError) {
      idempotencyKeyRef.current = '';
      setError(requestError.message);
      setBusy(false);
      payLock.current = false;
    }
  };

  return (
    <div className="content-page checkout-page">
      <section className="page-hero">
        <Link to="/lectures" className="text-link"><ArrowLeft size={15} /> Back to membership plans</Link>
        <div className="eyebrow"><i /> SECURE CHECKOUT</div>
        <h1>Complete your <em>membership.</em></h1>
        <p>Choose your plan and pay securely through Razorpay. Available payment methods are shown at checkout.</p>
      </section>
      <section className="section checkout-content">
        {loading ? <div className="empty-panel">Loading selected plan…</div> : error && !plan ? (
          <div className="empty-panel" role="alert">{error}<Link to="/lectures" className="text-link">Return to membership plans</Link></div>
        ) : plan && (
          <div className="checkout-card">
            <div className="checkout-plan">
              {currentSubscription && (
                String(currentSubscription.plan?._id || currentSubscription.plan) !== String(planId) ? (
                  <div className="checkout-upgrade-pill">
                    <strong>⚡ UPGRADING MEMBERSHIP</strong>
                    <p>Current plan: <b>{currentSubscription.plan?.name || 'Active Membership'}</b>. Upgrading to <b>{plan.name}</b> will activate new access immediately upon payment confirmation.</p>
                  </div>
                ) : (
                  <div className="checkout-upgrade-pill">
                    <strong>⚡ EXTENDING MEMBERSHIP</strong>
                    <p>You have an active plan for <b>{plan.name}</b>. This checkout will extend your validity by {plan.durationDays} days.</p>
                  </div>
                )
              )}
              <span className="eyebrow"><i /> SELECTED MEMBERSHIP</span>
              <h2>{plan.name}</h2>
              <p>{plan.description || 'Unlock the courses included in this membership plan and their private video lessons.'}</p>
              <div className="checkout-price">{pricing?.discountAmount>0&&<><span style={{textDecoration:'line-through',opacity:.6,marginRight:8}}>₹{Number(pricing.originalPrice||plan.price).toLocaleString('en-IN')}</span></>}₹{Number(pricing?.finalPrice??plan.price).toLocaleString('en-IN')} <small>INR</small></div>{pricing?.discountAmount>0&&<p className="checkout-login-note">Offer discount: ₹{Number(pricing.discountAmount).toLocaleString('en-IN')} {pricing.offer?.name&&`· ${pricing.offer.name}`}</p>}
              <div className="checkout-duration">{plan.durationDays} days of access</div>
              {!!plan.features?.length && <ul>{plan.features.map((feature, index) => <li key={index}><CheckCircle2 size={15} />{feature}</li>)}</ul>}
              {plan.courses?.length ? <p><strong>Included courses:</strong> {plan.courses.map(course => course.title).join(', ')}</p> : <p>Access to the full lecture library.</p>}
            </div>
            <div className="checkout-payment">
              <span className="eyebrow"><i /> PAYMENT OPTIONS</span>
              <h2>Choose payment method</h2>
              <p>Card and UPI are processed through Razorpay. Cash requests are verified and activated by the academy owner.</p>
              <div className="checkout-coupon"><label>Festival / Coupon code<input value={couponCode} onChange={e=>{setCouponCode(e.target.value.toUpperCase());setAppliedCouponCode('');setCouponMessage('Apply the code to validate it.');}} placeholder="Enter coupon code (optional)"/></label><button type="button" className="btn btn-outline" onClick={applyCoupon} disabled={couponBusy}>{couponBusy?'Checking…':'Apply offer'}</button>{couponMessage&&<p>{couponMessage}</p>}</div>
              <div className="checkout-methods checkout-payment-choice">
                <button type="button" className={paymentMethod==='card'?'selected':''} onClick={()=>{idempotencyKeyRef.current='';setPaymentMethod('card');}} disabled={busy}><CreditCard size={18}/> Card <small>Razorpay</small></button>
                <button type="button" className={paymentMethod==='upi'?'selected':''} onClick={()=>{idempotencyKeyRef.current='';setPaymentMethod('upi');}} disabled={busy}><Smartphone size={18}/> UPI <small>Razorpay / QR</small></button>
                <button type="button" className={paymentMethod==='cash'?'selected':''} onClick={()=>{idempotencyKeyRef.current='';setPaymentMethod('cash');}} disabled={busy}><Banknote size={18}/> Cash <small>Owner activation</small></button>
              </div>
              {paymentMethod==='cash' && (
                <div className="checkout-cash-instructions">
                  <strong><Banknote size={16} /> Cash purchase through academy owner</strong>
                  <p>
                    If you want to purchase or upgrade via cash, please contact the academy owner directly and pay them in cash.
                    According to your request, the owner will activate your plan and upload a payment screenshot as verified proof of payment.
                  </p>
                  {ownerPhone && (
                    <p>
                      <strong>Owner phone:</strong>{' '}
                      <a href={`tel:${ownerPhone.replace(/[^\d+]/g, '')}`} className="checkout-owner-phone">{ownerPhone}</a>
                    </p>
                  )}
                  <label>
                    Optional note for the owner
                    <input
                      value={manualReference}
                      maxLength={100}
                      onChange={e=>setManualReference(e.target.value)}
                      placeholder="e.g. Paid cash at academy office"
                    />
                  </label>
                </div>
              )}
              {error && <div className="form-error" role="alert">{error}</div>}
              {user && <div className={`checkout-verification ${user.isEmailVerified ? 'verified' : 'unverified'}`} role="status"><strong>{user.isEmailVerified ? '✓ Email verified' : '⚠ Email not verified'}</strong>{!user.isEmailVerified && <><p>You can sign in while unverified, but membership purchase and paid lectures stay locked until verification.</p><button type="button" className="btn btn-outline" onClick={resendVerification} disabled={verificationBusy}>{verificationBusy ? 'Sending…' : 'Send verification email'}</button></>}{verificationMessage && <p>{verificationMessage}</p>}</div>}
              {success ? (
                <div className="checkout-success" role="status">
                  <CheckCircle2 size={22} />
                  <p>{success}</p>
                  <Link to="/dashboard" className="btn btn-gold">Go to dashboard <ArrowUpRight size={15} /></Link>
                </div>
              ) : (
                <>
                  {!user && <p className="checkout-login-note">Sign in with your account to continue. <Link to="/login" state={{ from: `/checkout/${planId}` }}>Sign in</Link></p>}
                  <button className="btn btn-gold checkout-pay-button" onClick={pay} disabled={busy || Boolean(user && !user.isEmailVerified)}>
                    <LockKeyhole size={16} /> {busy ? 'Processing…' : (pricing?.offer?.isFree || pricing?.finalPrice===0 ? 'Activate free membership' : (paymentMethod==='cash' ? 'Submit cash purchase request' : currentSubscription && String(currentSubscription.plan?._id || currentSubscription.plan) !== String(planId) ? `Upgrade now · Pay ₹${Number((pricing?.finalPrice??plan.price??0)).toLocaleString('en-IN')}` : `Continue to pay ₹${Number((pricing?.finalPrice??plan.price??0)).toLocaleString('en-IN')}`))}
                  </button>
                </>
              )}
              <div className="checkout-security"><ShieldCheck size={16} /> Payment is processed by Razorpay. Card details are not stored by this website.</div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
