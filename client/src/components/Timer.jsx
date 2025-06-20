import { useState, useEffect } from "react";

import dayjs from "dayjs";

function Timer(props) {
  const [timeLeft, setTimeLeft] = useState(props.initialSeconds * 1000);
  const deltaTime = 100; // in milliseconds

  // Reset timer when initialSeconds changes or when stopped
  useEffect(() => {
    if (props.isRunning) setTimeLeft(props.initialSeconds * 1000);
  }, [props.isRunning, props.initialSeconds]);

  // /* using dayjs to measure passed time
  useEffect(() => {
    if (!props.isRunning) return;

    const endTime = dayjs().add(timeLeft, "milliseconds");

    const interval = setInterval(() => {
      const now = dayjs();
      const diff = endTime.diff(now, "milliseconds");

      setTimeLeft(() => {
        if (diff <= 0) {
          clearInterval(interval);
          setTimeout(() => props.onExpire());
          return 0;
        }
        return diff;
      });
    }, deltaTime);

    return () => clearInterval(interval);
  }, [props?.isRunning, timeLeft]);
  // */

  /* using only setInterval and clearInterval
  useEffect(() => {
    if (!props.isRunning) {
      return;
    }
    // Start countdown interval
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const nowTime = prev - deltaTime;
        if (nowTime <= 0) {
          clearInterval(interval);
          setTimeout(() => props.onExpire());
          return 0;
        }
        return nowTime;
      });
    }, deltaTime);

    return () => clearInterval(interval);
  }, [props.isRunning]);
  */

  // Format timeLeft as ss:mmm (seconds : milliseconds)
  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const mills = ms % 1000;
    return `${seconds.toString().padStart(2, "0")}:${mills
      .toString()
      .padStart(3, "0")}`;
  };

  return <div className="fs-4 fw-bold">{formatTime(timeLeft)}</div>;
}

export default Timer;
