import React from "react";
type Props = {
  progress: number;
};
const ProgressCircle = ({ progress }: Props) => {
  // Define the size and stroke width
  const radius = 10; // Radius of the circle
  const strokeWidth = 4; // Width of the stroke
  const circumference = 2 * Math.PI * radius; // Circumference of the circle

  // Calculate stroke-dashoffset based on progress (percentage)
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background Circle */}
      <circle
        cx="12" // Center x-coordinate
        cy="12" // Center y-coordinate
        r={radius}
        stroke="#F4D5F6"
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Progress Circle */}
      <circle
        cx="12" // Center x-coordinate
        cy="12" // Center y-coordinate
        r={radius}
        stroke="#F723F7"
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference} // Total length of the circle
        strokeDashoffset={offset} // Offset to control progress
        strokeLinecap="round" // Makes the edges of the stroke rounded
        transform="rotate(-90 12 12)" // Rotates the circle to start at the top
      />
    </svg>
  );
};

export default ProgressCircle;
