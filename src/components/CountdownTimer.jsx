import React, { useEffect, useState } from "react";

function CountdownTimer({ minutes = 10, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(minutes * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      onExpire && onExpire();
      return;
    }
    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, onExpire]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="text-center text-sm text-gray-600">
      OTP expires in: <span className="font-medium">{formatTime(timeLeft)}</span>
    </div>
  );
}

export default CountdownTimer;
