//DISCLAIMER: The input fields for the verification code of this file was generated partly by AI using Windsurf using the model Claude 3.7 Sonnet.
//DOCUMENTATION: This file was documented with the help of Cursor using the Claude-4-Sonnet model.

/**
 * Verify.tsx
 * Email verification page with 6-digit code input and resend functionality.
 */

import { useState } from 'react';
import loginImage from '../assets/login_image.png';
import { verifyEmail, resendVerificationCode } from '../lib/api';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

/**
 * Verify Component
 * Handles email verification with 6-digit code input and resend email functionality.
 */
export default function Verify() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [verificationEmail, setVerificationEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [resendMode, setResendMode] = useState(false);
  const [resendEmail, setResendEmail] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  /**
   * Handles verification code input with auto-focus to next field.
   */
  const handleVerificationInputChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    if (value && index < 5) {
      const nextInput = document.getElementById(`verification-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  /**
   * Handles form submission for email verification.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = verificationCode.join('');
    setVerifying(true);
    const result = await verifyEmail(code, token || '');
    if (result.success) {
      alert('Email verified successfully!');
      setVerificationEmail('');
      setVerificationCode(['', '', '', '', '', '']);
      
      navigate('/login');
    } else {
      setError(result.message);
    }
    setVerifying(false);
  };

  /**
   * Handles backspace navigation between input fields.
   */
  const handleVerificationKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && index > 0 && !verificationCode[index]) {
      const prevInput = document.getElementById(`verification-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  /**
   * Handles paste functionality for 6-digit codes.
   */
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').trim();
    if (!/^\d{6}$/.test(paste)) {
      setError('Please paste a 6-digit numeric code');
      return;
    }
    const newCode = paste.split('');
    setVerificationCode(newCode);

    const lastInput = document.getElementById('verification-5');
    if (lastInput) lastInput.focus();
  };

  /**
   * Handles resending verification email.
   */
  const handleResendCode = async () => {
    try {
      if (!resendEmail) {
        setError('Please enter your email');
        return;
      }
      setResending(true);
      const result = await resendVerificationCode(resendEmail);
      if (result.success) {
        alert('Verification email resent!');
        navigate(`/verify?token=${result.token}`);
        setError('');
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error('Error resending verification email:', error);
      setError('Failed to resend verification email');
    }
    setResending(false);
  };

  const handleCancelVerification = () => {
    navigate('/login');
  };

  return (
    <div className="font-poppins flex">
      <div className="hidden lg:flex lg:w-[50%]">
        <img src={loginImage} alt="Verification" className="p-8 pl-10 mt-20" />
      </div>
      <div className="w-full lg:w-[50%] flex flex-col">
        <div className="text-center lg:text-right mb-8 lg:mr-8 mt-8">
          <h3 className="text-[26px] font-bold">OPS Brainworks</h3>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="lg:pl-40 lg:pr-40">
            <div className="text-center mb-[24px]">
              <h2 className="text-[16px] mb-3">Verification Required</h2>
              {resendMode ? (
                <p className="text-[#5B5B5B] text-[16px] mb-1">Enter your email:</p>
              ) : (
                <p className="text-[#5B5B5B] text-[16px] mb-1">
                  Enter the 6-digit code sent to your email:
                </p>
              )}
              <p className="text-[#1682FD] font-medium">{verificationEmail}</p>
            </div>
            {error && <p className="text-red-500 text-center mb-4">{error}</p>}
            <form className="items-center justify-center flex flex-col" onSubmit={handleSubmit}>
              {!resendMode ? (
                <>
                  <div className="flex justify-center space-x-2 mb-[30px]">
                    {verificationCode.map((digit, index) => (
                      <input
                        key={index}
                        id={`verification-${index}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleVerificationInputChange(index, e.target.value)}
                        onKeyDown={(e) => handleVerificationKeyDown(index, e)}
                        onPaste={index === 0 ? handlePaste : undefined}
                        className="w-12 h-12 text-center text-xl border border-[#1682FD] rounded-md focus:outline-none focus:ring-2 focus:ring-[#1682FD]"
                        required
                      />
                    ))}
                  </div>

                  <div className="w-[232px] mb-4">
                    <button
                      type="submit"
                      className="w-[260px] bg-[#1682FD] text-white py-3 rounded-full text-[16px] font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      disabled={verifying}
                    >
                      {verifying ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        'Verify'
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="border border-gray-300 rounded-md px-4 py-2 w-[260px] text-sm"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="w-[260px] bg-[#1682FD] text-white py-3 rounded-full text-[16px] font-medium flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-60"
                    disabled={resending}
                  >
                    {resending ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Resend Verification Email'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResendMode(false);
                      setError('');
                    }}
                    className="text-gray-500 hover:underline text-sm mt-2 cursor-pointer"
                  >
                    Back to Code Entry
                  </button>
                </>
              )}

              {!resendMode && (
                <div className="flex justify-between mt-2 w-[335px] lg:w-[435px] text-sm">
                  <button
                    type="button"
                    onClick={() => setResendMode(true)}
                    className="text-gray-500 hover:underline cursor-pointer"
                  >
                    Didn't receive code?
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelVerification}
                    className="text-gray-500 hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
