import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyOtp, forgotPassword } from "../../../api/auth";
import OTPInput from "../../../components/OTPInput";
import CountdownTimer from "../../../components/CountdownTimer";
import Swal from "sweetalert2";

function VerifyOtp() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const email = state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [expired, setExpired] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Handle OTP verification
  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await verifyOtp(email, otp);
      const { resetToken } = res.data;

      await Swal.fire({
        icon: "success",
        title: "OTP Verified",
        text: "You can now reset your password",
        confirmButtonText: "Proceed",
      });

      navigate("/reset-password", { state: { email, resetToken } });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text: err.response?.data?.message || "Invalid or expired OTP",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle Resend OTP
  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      await forgotPassword(email);

      await Swal.fire({
        icon: "success",
        title: "OTP Sent",
        text: `A new OTP has been sent to ${email}`,
      });

      setExpired(false);
      setOtp("");
      setResendCooldown(30);
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.response?.data?.message || "Error resending OTP",
      });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white shadow-md rounded-2xl p-8 w-80">
        <h2 className="text-xl font-bold mb-4 text-center">Verify OTP</h2>

        <p className="text-sm text-gray-600 mb-4 text-center">
          Enter the 6-digit OTP sent to <span className="font-medium">{email}</span>
        </p>

        <form onSubmit={handleVerify} className="flex flex-col items-center gap-4">
          <OTPInput value={otp} onChange={setOtp} length={6} />

          <CountdownTimer minutes={10} onExpire={() => setExpired(true)} />

          <button
            type="submit"
            className={`bg-green-600 hover:bg-green-700 text-white w-full py-2 rounded transition disabled:opacity-50`}
            disabled={loading || expired || otp.length < 6}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        {expired && (
          <p className="text-sm text-center mt-2 text-red-500">OTP expired. Resend below.</p>
        )}

        <button
          onClick={handleResend}
          disabled={resendCooldown > 0}
          className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded disabled:opacity-50 transition"
        >
          {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
        </button>
      </div>
    </div>
  );
}

export default VerifyOtp;
