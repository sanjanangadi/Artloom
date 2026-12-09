// components/ArtisanVerificationWizard.jsx
// Two-Step Artisan Onboarding & Verification Wizard:
// Step A: Mobile OTP Verification
// Step B: Aadhaar Identity Verification (Sandbox Mode with Verhoeff Checksum, Masking & Mandatory Consent)
// Step C: Craft Proof Submission (Pehchan Card / UDYAM / Workshop Photo)

import { useState, useEffect } from 'react';
import {
  Phone,
  ShieldCheck,
  FileCheck2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Clock,
  Upload,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import VerifiedArtisanBadge from './VerifiedArtisanBadge';
import {
  sanitizeDigits,
  validateAadhaarNumber,
  formatAadhaarGrouped,
  maskAadhaarDisplay,
  generateSandboxAadhaar,
} from '../utils/verhoeff';

const PROOF_TYPES = ['Pehchan Card', 'UDYAM Certificate', 'Workshop Photo', 'Other'];

export default function ArtisanVerificationWizard({ onVerified }) {
  const { user, updateUser, refreshUser } = useAuth();
  const profile = user?.artisanProfile || {};

  // Step A: Mobile OTP state (if email-registered user hasn't verified phone yet)
  const [phoneInput, setPhoneInput] = useState(user?.phone || '');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneLoading, setPhoneLoading] = useState(false);

  // Step B: Aadhaar Sandbox state
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [maskAadhaar, setMaskAadhaar] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [aadhaarOtpSent, setAadhaarOtpSent] = useState(false);
  const [aadhaarOtp, setAadhaarOtp] = useState('');
  const [aadhaarLoading, setAadhaarLoading] = useState(false);
  const [sandboxHint, setSandboxHint] = useState('');

  // Step C: Craft Proof state
  const [craftProofType, setCraftProofType] = useState(profile.craftProofType || 'Pehchan Card');
  const [craftProofFile, setCraftProofFile] = useState(null);
  const [craftProofPreview, setCraftProofPreview] = useState('');
  const [craftProofUrl, setCraftProofUrl] = useState(profile.craftProofUrl || '');
  const [craftSpecialisation, setCraftSpecialisation] = useState(
    profile.craftSpecialisation || user?.craftType || ''
  );
  const [region, setRegion] = useState(profile.region || user?.location || '');
  const [proofLoading, setProofLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.phone && !phoneInput) setPhoneInput(user.phone);
    if (profile.craftProofType) setCraftProofType(profile.craftProofType);
    if (profile.craftProofUrl && !craftProofUrl) setCraftProofUrl(profile.craftProofUrl);
  }, [user, profile.craftProofType, profile.craftProofUrl]);

  const aadhaarValidation = aadhaarDigits.length > 0 ? validateAadhaarNumber(aadhaarDigits) : null;
  const isAadhaarValid = Boolean(aadhaarValidation?.valid);

  // Step A Handlers
  const handleSendPhoneOtp = async () => {
    setPhoneLoading(true);
    try {
      const res = await api.post('/auth/send-otp', { phone: phoneInput });
      setPhoneOtpSent(true);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send mobile OTP.');
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async (e) => {
    e.preventDefault();
    setPhoneLoading(true);
    try {
      const res = await api.post('/auth/verify-phone-otp', { phone: phoneInput, otp: phoneOtp });
      updateUser(res.data.user);
      setPhoneOtpSent(false);
      setPhoneOtp('');
      toast.success('Mobile number verified!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid mobile OTP.');
    } finally {
      setPhoneLoading(false);
    }
  };

  // Step B Handlers
  const handleAadhaarChange = (e) => {
    const clean = sanitizeDigits(e.target.value).slice(0, 12);
    setAadhaarDigits(clean);
    if (clean.length === 12) {
      setMaskAadhaar(true);
    }
  };

  const handleFillSandboxAadhaar = () => {
    const validSample = generateSandboxAadhaar();
    setAadhaarDigits(validSample);
    setMaskAadhaar(true);
    toast.success(`Filled Verhoeff-valid Sandbox Aadhaar (${maskAadhaarDisplay(validSample)})`);
  };

  const handleSendAadhaarOtp = async () => {
    if (!consentChecked) {
      return toast.error('Please check the Aadhaar consent box first.');
    }
    if (!isAadhaarValid) {
      return toast.error(aadhaarValidation?.error || 'Enter a valid 12-digit Aadhaar number.');
    }

    setAadhaarLoading(true);
    try {
      const res = await api.post('/send-aadhaar-otp', {
        aadhaarNumber: aadhaarDigits,
        consent: true,
      });
      setAadhaarOtpSent(true);
      setMaskAadhaar(true);
      setSandboxHint(res.data.sandboxOtp || '123456');
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate Aadhaar OTP.');
    } finally {
      setAadhaarLoading(false);
    }
  };

  const handleVerifyAadhaarOtp = async (e) => {
    e.preventDefault();
    setAadhaarLoading(true);
    try {
      const res = await api.post('/verify-aadhaar-otp', {
        aadhaarNumber: aadhaarDigits,
        consent: consentChecked,
        otp: aadhaarOtp,
      });
      updateUser(res.data.user);
      setAadhaarOtpSent(false);
      setAadhaarOtp('');
      setAadhaarDigits('');
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Aadhaar OTP verification failed.');
    } finally {
      setAadhaarLoading(false);
    }
  };

  // Step C Handlers
  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setCraftProofFile(file);
    if (file && file.type.startsWith('image/')) {
      setCraftProofPreview(URL.createObjectURL(file));
    } else {
      setCraftProofPreview('');
    }
  };

  const handleSubmitCraftProof = async (e) => {
    e.preventDefault();
    if (!craftProofFile && !craftProofUrl.trim()) {
      return toast.error('Please upload a craft proof file or provide a document URL.');
    }

    setProofLoading(true);
    try {
      const formData = new FormData();
      formData.append('craftProofType', craftProofType);
      if (craftSpecialisation) formData.append('craftSpecialisation', craftSpecialisation);
      if (region) formData.append('region', region);
      if (craftProofFile) formData.append('craftProof', craftProofFile);
      if (craftProofUrl.trim()) formData.append('craftProofUrl', craftProofUrl.trim());

      const res = await api.post('/artisan/craft-proof', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(res.data.user);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit craft proof.');
    } finally {
      setProofLoading(false);
    }
  };

  const handleRefreshStatus = async () => {
    setRefreshing(true);
    try {
      const updated = await refreshUser();
      if (updated?.role === 'artisan_verified') {
        toast.success('Congratulations! Your account is now Verified Local Artisan.');
        if (onVerified) onVerified(updated);
      } else {
        toast.success('Verification status refreshed.');
      }
    } catch {
      toast.error('Could not refresh status.');
    } finally {
      setRefreshing(false);
    }
  };

  const isPhoneDone = Boolean(user?.isPhoneVerified);
  const isAadhaarDone = Boolean(profile.isAadhaarVerified);
  const isProofSubmitted = Boolean(profile.craftProofUrl);
  const verificationStatus = profile.verificationStatus || 'PENDING';
  const isVerifiedRole = user?.role === 'artisan_verified';

  const displayedAadhaarValue = maskAadhaar
    ? maskAadhaarDisplay(aadhaarDigits)
    : formatAadhaarGrouped(aadhaarDigits);

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <h2 className="text-xl font-display font-bold text-white">Artisan Verification Status</h2>
            {isVerifiedRole ? (
              <VerifiedArtisanBadge size="lg" />
            ) : verificationStatus === 'REJECTED' ? (
              <span className="badge bg-rose-500/20 border border-rose-400/40 text-rose-300 flex items-center gap-1">
                <AlertCircle size={13} /> REJECTED
              </span>
            ) : (
              <span className="badge bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center gap-1">
                <Clock size={13} /> {verificationStatus}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-300">
            {isVerifiedRole
              ? 'Your identity and craft credentials are verified. You have full access to publish and manage crafts.'
              : isAadhaarDone && isProofSubmitted
              ? 'Both Aadhaar and craft proof are submitted. An administrator is reviewing your application.'
              : 'Complete Mobile OTP, Aadhaar Sandbox verification, and Craft Proof submission to unlock product listings.'}
          </p>
          {verificationStatus === 'REJECTED' && profile.rejectionReason && (
            <p className="text-xs text-rose-300 mt-2 bg-rose-500/10 border border-rose-400/30 rounded-lg px-3 py-2">
              Admin Feedback: {profile.rejectionReason}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleRefreshStatus}
          disabled={refreshing}
          className="btn-secondary text-sm py-2.5 px-4 flex items-center gap-2 self-start md:self-center whitespace-nowrap"
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          Refresh Status
        </button>
      </div>

      {/* Stepper Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* STEP A: Mobile OTP */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="badge bg-white/[0.08] border border-white/15 text-amber-300">Step A</span>
              {isPhoneDone ? (
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 size={15} /> Verified
                </span>
              ) : (
                <span className="text-xs text-slate-400">Pending</span>
              )}
            </div>
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2 mb-2">
              <Phone size={18} className="text-orange-400" /> Mobile OTP
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Registered mobile number verified via OTP for buyer/order alerts.
            </p>

            {isPhoneDone ? (
              <div className="bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-4 text-sm">
                <p className="text-emerald-300 font-semibold">+91 {user.phone}</p>
                <p className="text-xs text-slate-300 mt-1">Mobile number verified via OTP.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="input-field text-sm py-2.5"
                />
                {!phoneOtpSent ? (
                  <button
                    type="button"
                    onClick={handleSendPhoneOtp}
                    disabled={phoneLoading}
                    className="btn-secondary w-full text-sm py-2.5"
                  >
                    {phoneLoading ? 'Sending...' : 'Send Mobile OTP'}
                  </button>
                ) : (
                  <form onSubmit={handleVerifyPhoneOtp} className="space-y-2.5">
                    <input
                      type="text"
                      maxLength={6}
                      value={phoneOtp}
                      onChange={(e) => setPhoneOtp(sanitizeDigits(e.target.value).slice(0, 6))}
                      placeholder="Enter OTP (123456)"
                      className="input-field text-sm py-2.5 tracking-widest text-center"
                      required
                    />
                    <button type="submit" disabled={phoneLoading} className="btn-primary w-full text-sm py-2.5">
                      {phoneLoading ? 'Verifying...' : 'Verify Mobile OTP'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* STEP B: Aadhaar Verification (Sandbox Mode) */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="badge bg-white/[0.08] border border-white/15 text-amber-300">Step B</span>
            {isAadhaarDone ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 size={15} /> Verified
              </span>
            ) : (
              <span className="text-xs text-amber-300">Sandbox Mode</span>
            )}
          </div>
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2 mb-2">
            <ShieldCheck size={18} className="text-orange-400" /> Aadhaar Identity
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Validated locally & on server with Verhoeff Checksum. Only last 4 digits are ever saved.
          </p>

          {isAadhaarDone ? (
            <div className="bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-4 space-y-1.5">
              <p className="text-sm font-mono font-bold text-emerald-300 tracking-wider">
                {profile.aadhaarMasked || `XXXX-XXXX-${profile.aadhaarLast4}`}
              </p>
              <p className="text-xs text-slate-300">Aadhaar e-KYC verified in Sandbox Mode.</p>
              {profile.aadhaarConsentTimestamp && (
                <p className="text-[11px] text-slate-400">
                  Consent recorded: {new Date(profile.aadhaarConsentTimestamp).toLocaleString('en-IN')}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-200">12-Digit Aadhaar Number</label>
                <button
                  type="button"
                  onClick={handleFillSandboxAadhaar}
                  className="text-[11px] text-amber-300 hover:text-amber-200 flex items-center gap-1 font-semibold"
                >
                  <Sparkles size={12} /> Use Valid Demo No.
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={displayedAadhaarValue}
                  onChange={handleAadhaarChange}
                  onFocus={() => setMaskAadhaar(false)}
                  onBlur={() => {
                    if (aadhaarDigits.length >= 4) setMaskAadhaar(true);
                  }}
                  placeholder="XXXX-XXXX-1234"
                  className="input-field pr-10 font-mono text-sm py-2.5 tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setMaskAadhaar((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label={maskAadhaar ? 'Show Aadhaar digits' : 'Mask Aadhaar digits'}
                >
                  {maskAadhaar ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>

              {aadhaarValidation && (
                <p
                  className={`text-xs flex items-center gap-1.5 ${
                    aadhaarValidation.valid ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {aadhaarValidation.valid ? (
                    <>
                      <CheckCircle2 size={13} /> Valid Verhoeff checksum (last 4: {aadhaarValidation.last4})
                    </>
                  ) : (
                    <>
                      <AlertCircle size={13} /> {aadhaarValidation.error}
                    </>
                  )}
                </p>
              )}

              {/* Mandatory User Consent Checkbox */}
              <label className="flex items-start gap-2.5 bg-white/[0.04] border border-white/10 rounded-xl p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 accent-orange-500 h-4 w-4 rounded"
                />
                <span className="text-xs text-slate-200 leading-relaxed">
                  I consent to verify my Aadhaar for artisan onboarding
                </span>
              </label>

              {!aadhaarOtpSent ? (
                <button
                  type="button"
                  onClick={handleSendAadhaarOtp}
                  disabled={!consentChecked || !isAadhaarValid || aadhaarLoading}
                  className="btn-primary w-full text-sm py-2.5"
                >
                  {aadhaarLoading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              ) : (
                <form onSubmit={handleVerifyAadhaarOtp} className="space-y-2.5">
                  <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-1.5">
                    Sandbox Test OTP: <strong>{sandboxHint || '123456'}</strong>
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={aadhaarOtp}
                    onChange={(e) => setAadhaarOtp(sanitizeDigits(e.target.value).slice(0, 6))}
                    placeholder="Enter 6-digit OTP (123456)"
                    className="input-field text-sm py-2.5 tracking-widest text-center"
                    required
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAadhaarOtpSent(false)}
                      className="btn-secondary text-xs py-2 px-3"
                    >
                      Change
                    </button>
                    <button type="submit" disabled={aadhaarLoading} className="btn-primary flex-1 text-sm py-2">
                      {aadhaarLoading ? 'Verifying...' : 'Verify Aadhaar OTP'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* STEP C: Craft Proof Submission */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="badge bg-white/[0.08] border border-white/15 text-amber-300">Step C</span>
            {isProofSubmitted ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 size={15} /> Submitted
              </span>
            ) : (
              <span className="text-xs text-slate-400">Required</span>
            )}
          </div>
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2 mb-2">
            <FileCheck2 size={18} className="text-orange-400" /> Craft Proof
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Upload your Artisan Pehchan card, UDYAM certificate, or workshop photograph.
          </p>

          <form onSubmit={handleSubmitCraftProof} className="space-y-3">
            <select
              value={craftProofType}
              onChange={(e) => setCraftProofType(e.target.value)}
              className="input-field text-sm py-2.5"
            >
              {PROOF_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={craftSpecialisation}
                onChange={(e) => setCraftSpecialisation(e.target.value)}
                placeholder="Craft (e.g. Blue Pottery)"
                className="input-field text-xs py-2"
              />
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="City, State"
                className="input-field text-xs py-2"
              />
            </div>

            <label className="block bg-white/[0.04] border border-dashed border-white/25 hover:border-orange-400/60 rounded-xl p-3 text-center cursor-pointer transition-colors">
              <Upload size={18} className="mx-auto text-amber-300 mb-1" />
              <span className="text-xs text-slate-200 block truncate">
                {craftProofFile ? craftProofFile.name : 'Upload JPG, PNG, or PDF (max 5MB)'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <input
              type="text"
              value={craftProofUrl}
              onChange={(e) => setCraftProofUrl(e.target.value)}
              placeholder="Or paste proof image URL (e.g. /images/hero-craft.jpg)"
              className="input-field text-xs py-2"
            />

            {(craftProofPreview || profile.craftProofUrl) && (
              <div className="flex items-center gap-3 bg-white/[0.04] border border-white/10 rounded-xl p-2.5">
                {craftProofPreview || /\.(png|jpe?g|webp|gif|svg)$/i.test(profile.craftProofUrl) ? (
                  <img
                    src={craftProofPreview || profile.craftProofUrl}
                    alt="Craft proof preview"
                    className="w-12 h-12 rounded-lg object-cover border border-white/15"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center text-xs text-amber-300 font-bold">
                    DOC
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white truncate">
                    {craftProofFile ? 'Selected File' : profile.craftProofType || 'Uploaded Proof'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {craftProofFile ? craftProofFile.name : profile.craftProofUrl}
                  </p>
                </div>
              </div>
            )}

            <button type="submit" disabled={proofLoading} className="btn-primary w-full text-sm py-2.5">
              {proofLoading
                ? 'Submitting...'
                : isProofSubmitted
                ? 'Update Craft Proof'
                : 'Submit for Admin Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
