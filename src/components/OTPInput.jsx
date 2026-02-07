import React, { useRef } from "react";

function OTPInput({ length = 6, value, onChange }) {
  const inputs = useRef([]);

  const handleChange = (e, idx) => {
    const val = e.target.value.replace(/\D/, "");
    if (!val) return;

    const newValue = value.split("");
    newValue[idx] = val;
    onChange(newValue.join(""));

    // move focus to next input
    if (idx < length - 1) {
      inputs.current[idx + 1].focus();
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace") {
      const newValue = value.split("");
      newValue[idx] = "";
      onChange(newValue.join(""));
      if (idx > 0) inputs.current[idx - 1].focus();
    }
  };

  return (
    <div className="flex justify-center gap-2">
      {Array(length)
        .fill(0)
        .map((_, idx) => (
          <input
            key={idx}
            type="text"
            maxLength={1}
            value={value[idx] || ""}
            onChange={(e) => handleChange(e, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            ref={(el) => (inputs.current[idx] = el)}
            className="w-10 h-10 text-center border rounded-md focus:ring focus:ring-blue-400 text-lg"
          />
        ))}
    </div>
  );
}

export default OTPInput;
