import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { authService } from '../services';
import toast from 'react-hot-toast';

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
    email: z.string().email('Please enter a valid email'),
    mobile: z
      .string()
      .regex(/^[0-9]{10,15}$/, 'Please enter a valid mobile number')
      .optional()
      .or(z.literal('')),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one symbol'),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, 'You must accept the Terms & Privacy Policy'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({ resolver: zodResolver(schema) });
  const livePassword = watch('password', '');
  const passwordRules = { length: livePassword.length >= 8, uppercase: /[A-Z]/.test(livePassword), number: /[0-9]/.test(livePassword), symbol: /[^A-Za-z0-9]/.test(livePassword) };

  const onSubmit = async (data) => {
    try {
      const { fullName, email, mobile, password, confirmPassword } = data;
      await authService.signup({ fullName, email, mobile, password, confirmPassword });
      setSuccess(true);
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed. Please try again.';
      toast.error(msg);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center card">
          <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={28} className="text-green-400" />
          </div>
          <h2 className="text-white font-bold text-xl mb-3 font-display">Check Your Email!</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            We've sent a verification link to your email address. Please click the link to verify your email and activate your account.
          </p>
          <p className="text-slate-500 text-xs mb-6">
            Didn't receive it? Check your spam folder, or{' '}
            <Link to="/resend-verification" className="text-amber-400 hover:underline">
              request a new link
            </Link>
            .
          </p>
          <Link to="/login" className="btn-primary w-full text-center block">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-blue-500/4 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <img src="/logo.png" alt="TBLTH" className="h-10 w-auto" onError={(e) => { e.target.style.display = 'none'; }} />
            <div className="text-left">
              <div className="text-white font-bold text-sm">Trade Be Like</div>
              <div className="text-amber-400 font-bold text-sm">Trojan Horse Academy</div>
            </div>
          </Link>
          <h1 className="text-white font-bold text-2xl font-display">Create Your Account</h1>
          <p className="text-slate-400 text-sm mt-1">Join thousands of traders learning with us</p>
        </div>

        <div className="card-glass rounded-2xl border border-white/10 p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="signup-name">Full Name *</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-name"
                  type="text"
                  className={`input-field pl-10 ${errors.fullName ? 'error' : ''}`}
                  placeholder="Your full name"
                  autoComplete="name"
                  {...register('fullName')}
                />
              </div>
              {errors.fullName && <p className="error-text">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="signup-email">Email Address *</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-email"
                  type="email"
                  className={`input-field pl-10 ${errors.email ? 'error' : ''}`}
                  placeholder="your@email.com"
                  autoComplete="email"
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="signup-mobile">Mobile Number</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-mobile"
                  type="tel"
                  className={`input-field pl-10 ${errors.mobile ? 'error' : ''}`}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  {...register('mobile')}
                />
              </div>
              {errors.mobile && <p className="error-text">{errors.mobile.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="signup-password">Password *</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field pl-10 pr-10 ${errors.password ? 'error' : ''}`}
                  placeholder="8+ chars, uppercase, number, symbol"
                  autoComplete="new-password"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <div aria-live="polite" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px 10px',marginTop:'8px',fontSize:'12px'}}>
                {[['length','At least 8 characters'],['uppercase','One uppercase letter'],['number','One number'],['symbol','One symbol']].map(([key,label]) => <span key={key} style={{color:passwordRules[key]?'#22c55e':'#94a3b8'}}>{passwordRules[key]?'✓':'○'} {label}</span>)}
              </div>
              {errors.password && <p className="error-text">{errors.password.message}</p>}
            </div>

            <div>
              <label className="label" htmlFor="signup-confirm">Confirm Password *</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className={`input-field pl-10 pr-10 ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="error-text">{errors.confirmPassword.message}</p>}
            </div>

            <div className="flex items-start gap-3 pt-1">
              <input
                id="signup-terms"
                type="checkbox"
                className="mt-0.5 rounded border-white/20 bg-white/5 accent-amber-500"
                {...register('acceptTerms')}
              />
              <label htmlFor="signup-terms" className="text-slate-400 text-xs leading-relaxed">
                I agree to the{' '}
                <Link to="/terms" className="text-amber-400 hover:underline">Terms & Conditions</Link>
                {' '}and{' '}
                <Link to="/privacy-policy" className="text-amber-400 hover:underline">Privacy Policy</Link>.
                I understand that Forex trading involves significant risk.
              </label>
            </div>
            {errors.acceptTerms && <p className="error-text -mt-1">{errors.acceptTerms.message}</p>}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
              {isSubmitting ? <><span className="spinner" /> Creating Account...</> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
              Sign In
            </Link>
          </p>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          <Link to="/" className="hover:text-slate-500 transition-colors">← Back to website</Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
