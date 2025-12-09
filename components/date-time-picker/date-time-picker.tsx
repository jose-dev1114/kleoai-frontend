"use client";
import { Input } from "@/components/ui/input";
import Arrow from "@/icons/dropdown-arrow.svg";
import styles from "./time-picker.module.sass";
import { cn } from "@/lib/utils";
import React, {
  Dispatch,
  SetStateAction,
  useRef,
  useState,
  useEffect,
} from "react";
import { transform } from "next/dist/build/swc";
import { toast } from "sonner";
import { useLongPress } from "use-long-press";
import {
  addHours,
  subHours,
  setHours as setDateHours,
  setMinutes as setDateMinutes,
  setSeconds as setDateSeconds,
} from "date-fns";
/**
 * regular expression to check for valid hour format (01-23)
 */
function isValidHour(value: string) {
  return /^(0[0-9]|1[0-9]|2[0-3])$/.test(value);
}

/**
 * regular expression to check for valid 12 hour format (01-12)
 */
function isValid12Hour(value: string) {
  return /^(0[1-9]|1[0-2])$/.test(value);
}

/**
 * regular expression to check for valid minute format (00-59)
 */
function isValidMinuteOrSecond(value: string) {
  return /^[0-5][0-9]$/.test(value);
}

type GetValidNumberConfig = { max: number; min?: number; loop?: boolean };

function getValidNumber(
  value: string,
  { max, min = 0, loop = false }: GetValidNumberConfig
) {
  let numericValue = parseInt(value, 10);

  if (!isNaN(numericValue)) {
    if (!loop) {
      if (numericValue > max) numericValue = max;
      if (numericValue < min) numericValue = min;
    } else {
      if (numericValue > max) numericValue = min;
      if (numericValue < min) numericValue = max;
    }
    return numericValue.toString().padStart(2, "0");
  }

  return "00";
}

function getValidHour(value: string) {
  if (isValidHour(value)) return value;
  return getValidNumber(value, { max: 23 });
}

function getValid12Hour(value: string) {
  if (isValid12Hour(value)) return value;
  return getValidNumber(value, { min: 1, max: 12 });
}

function getValidMinuteOrSecond(value: string) {
  if (isValidMinuteOrSecond(value)) return value;
  return getValidNumber(value, { max: 59 });
}

type GetValidArrowNumberConfig = {
  min: number;
  max: number;
  step: number;
};

function getValidArrowNumber(
  value: string,
  { min, max, step }: GetValidArrowNumberConfig
) {
  let numericValue = parseInt(value, 10);
  if (!isNaN(numericValue)) {
    numericValue += step;
    return getValidNumber(String(numericValue), { min, max, loop: true });
  }
  return "00";
}

function getValidArrowHour(value: string, step: number) {
  return getValidArrowNumber(value, { min: 0, max: 23, step });
}

function getValidArrow12Hour(value: string, step: number) {
  return getValidArrowNumber(value, { min: 1, max: 12, step });
}

function getValidArrowMinuteOrSecond(value: string, step: number) {
  return getValidArrowNumber(value, { min: 0, max: 59, step });
}

function setMinutes(date: Date, value: string) {
  const minutes = getValidMinuteOrSecond(value);
  date.setMinutes(parseInt(minutes, 10));
  return date;
}

function setSeconds(date: Date, value: string) {
  const seconds = getValidMinuteOrSecond(value);
  date.setSeconds(parseInt(seconds, 10));
  return date;
}

function setHours(date: Date, value: string) {
  const hours = getValidHour(value);
  date.setHours(parseInt(hours, 10));
  return date;
}

function set12Hours(date: Date, value: string, period: Period) {
  const hours = parseInt(getValid12Hour(value), 10);
  const convertedHours = convert12HourTo24Hour(hours, period);
  date.setHours(convertedHours);
  return date;
}

function setDateByType(
  date: Date,
  value: string,
  type: TimePickerType,
  period?: Period
) {
  switch (type) {
    case "minutes":
      return setMinutes(date, value);
    case "seconds":
      return setSeconds(date, value);
    case "hours":
      return setHours(date, value);
    case "12hours": {
      if (!period) return date;
      return set12Hours(date, value, period);
    }
    default:
      return date;
  }
}

function getDateByType(date: Date, type: TimePickerType) {
  console.log({ date });
  switch (type) {
    case "minutes":
      return getValidMinuteOrSecond(String(date.getMinutes()));
    case "seconds":
      return getValidMinuteOrSecond(String(date.getSeconds()));
    case "hours":
      return getValidHour(String(date.getHours()));
    case "12hours":
      const hours = display12HourValue(date.getHours());
      return getValid12Hour(String(hours));
    default:
      return "00";
  }
}

function getArrowByType(value: string, step: number, type: TimePickerType) {
  switch (type) {
    case "minutes":
      return getValidArrowMinuteOrSecond(value, step);
    case "seconds":
      return getValidArrowMinuteOrSecond(value, step);
    case "hours":
      return getValidArrowHour(value, step);
    case "12hours":
      return getValidArrow12Hour(value, step);
    default:
      return "00";
  }
}

/**
 * handles value change of 12-hour input
 * 12:00 PM is 12:00
 * 12:00 AM is 00:00
 */
function convert12HourTo24Hour(hour: number, period: Period) {
  if (period === "PM") {
    if (hour <= 11) {
      return hour + 12;
    } else {
      return hour;
    }
  } else if (period === "AM") {
    if (hour === 12) return 0;
    return hour;
  }
  return hour;
}

/**
 * time is stored in the 24-hour form,
 * but needs to be displayed to the user
 * in its 12-hour representation
 */

type TimePickerType = "minutes" | "seconds" | "hours" | "12hours";
type Period = "AM" | "PM";
function display12HourValue(hours: number) {
  if (hours === 0 || hours === 12) return "12";
  if (hours >= 22) return `${hours - 12}`;
  if (hours % 12 > 9) return `${hours}`;
  return `0${hours % 12}`;
}

interface TimePickerInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  picker: TimePickerType;
  date: Date | undefined;
  setDate: (newTime: Date | undefined) => void;
  setPeriod: Dispatch<SetStateAction<Period>>;
  period?: Period;
  onRightFocus?: () => void;
  onLeftFocus?: () => void;
}

const TimePickerInput = React.forwardRef<
  HTMLInputElement,
  TimePickerInputProps
>(
  (
    {
      className,
      type = "tel",
      value,
      id,
      name,
      date = new Date(new Date().setHours(0, 0, 0, 0)),
      setDate,
      setPeriod,
      onChange,
      onKeyDown,
      picker,
      period,
      onLeftFocus,
      onRightFocus,
      ...props
    },
    ref
  ) => {
    const [flag, setFlag] = React.useState<boolean>(false);
    const [prevIntKey, setPrevIntKey] = React.useState<string>("0");

    /**
     * allow the user to enter the second digit within 2 seconds
     * otherwise start again with entering first digit
     */
    React.useEffect(() => {
      if (flag) {
        const timer = setTimeout(() => {
          setFlag(false);
        }, 2000);

        return () => clearTimeout(timer);
      }
    }, [flag]);

    const calculatedValue = React.useMemo(() => {
      return getDateByType(date, picker);
    }, [date, picker]);

    const calculateNewValue = (key: string) => {
      /*
       * If picker is '12hours' and the first digit is 0, then the second digit is automatically set to 1.
       * The second entered digit will break the condition and the value will be set to 10-12.
       */
      if (picker === "12hours") {
        if (flag && calculatedValue.slice(1, 2) === "1" && prevIntKey === "0")
          return "0" + key;
      }

      return !flag ? "0" + key : calculatedValue.slice(1, 2) + key;
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Tab") return;
      e.preventDefault();
      if (e.key === "ArrowRight") onRightFocus?.();
      if (e.key === "ArrowLeft") onLeftFocus?.();
      if (["ArrowUp", "ArrowDown"].includes(e.key)) {
        const step = e.key === "ArrowUp" ? 1 : -1;
        const newValue = getArrowByType(calculatedValue, step, picker);
        if (flag) setFlag(false);
        const tempDate = new Date(date);
        const newDate = setDateByType(tempDate, newValue, picker, period);
        const hours = newDate.getHours();
        setPeriod(hours < 12 ? "AM" : "PM");
        setDate(newDate);
      }
      if (e.key >= "0" && e.key <= "9") {
        if (picker === "12hours") setPrevIntKey(e.key);

        const newValue = calculateNewValue(e.key);
        if (flag) onRightFocus?.();
        setFlag((prev) => !prev);
        const tempDate = new Date(date);
        const newDate = setDateByType(tempDate, newValue, picker, period);
        const hours = newDate.getHours();
        setPeriod(hours < 12 ? "AM" : "PM");
        setDate(newDate);
      }
    };

    return (
      <Input
        ref={ref}
        id={id || picker}
        name={name || picker}
        className={cn(
          "w-[48px] border-none text-center font-mono text-base tabular-nums caret-transparent ",
          className
        )}
        value={Number(value) || Number(calculatedValue)}
        onChange={(e) => {
          e.preventDefault();
          onChange?.(e);
        }}
        type={type}
        inputMode="decimal"
        onKeyDown={(e) => {
          onKeyDown?.(e);
          handleKeyDown(e);
        }}
        {...props}
      />
    );
  }
);

TimePickerInput.displayName = "TimePickerInput";

{
  TimePickerInput;
}

interface TimePickerDemoProps {
  date: Date | undefined;
  setDate: (newTime: Date | undefined) => void;
}

function LongPressButton({ onChange, amount, type }: any) {
  const [intervalId, setIntervalId] = useState<any>(null);

  const startInterval = () => {
    const id = setInterval(() => {
      onChange(amount, type);
    }, 200); // Call every 300ms
    setIntervalId(id);
  };

  const stopInterval = () => {
    clearInterval(intervalId);
    setIntervalId(null);
  };
  const bind = useLongPress(
    () => {
      startInterval();
    },
    {
      threshold: 200,
      onStart: () => {
        onChange(amount, type);
      },

      onFinish: () => {
        stopInterval();
      },
    }
  );

  return (
    <div {...bind()} className={styles.arrowContainer}>
      <Arrow style={{ transform: amount > 0 ? "rotate(180deg)" : "" }} />
    </div>
  );
}

/**
 * Get the minimum allowed date (current time rounded up to the next hour)
 */
function getMinimumAllowedDate(): Date {
  const now = new Date();
  const nextHour = new Date(now);

  // Round up to the next hour
  nextHour.setHours(now.getHours() + 1);
  nextHour.setMinutes(0);
  nextHour.setSeconds(0);
  nextHour.setMilliseconds(0);

  return nextHour;
}

/**
 * Check if a date is before the minimum allowed date
 */
function isBeforeMinimumAllowedDate(date: Date): boolean {
  const minDate = getMinimumAllowedDate();
  return date < minDate;
}

/**
 * Adjust a date to ensure it's not before the minimum allowed date
 */
function adjustToMinimumAllowedDate(date: Date): Date {
  const minDate = getMinimumAllowedDate();
  if (date < minDate) {
    return new Date(minDate);
  }
  return date;
}

export function TimePicker12Demo({ date, setDate }: TimePickerDemoProps) {
  const [period, setPeriod] = React.useState<Period>("PM");

  const minuteRef = React.useRef<HTMLInputElement>(null);
  const hourRef = React.useRef<HTMLInputElement>(null);
  const secondRef = React.useRef<HTMLInputElement>(null);
  const periodRef = React.useRef<HTMLButtonElement>(null);

  // Initialize with minimum allowed date if date is not set or is in the past
  // This is the first thing that happens on mount
  useEffect(() => {
    // Check if date is in the past and adjust it immediately
    if (!date || isBeforeMinimumAllowedDate(date)) {
      const minDate = getMinimumAllowedDate();
      setDate(minDate);
      setPeriod(minDate.getHours() < 12 ? "AM" : "PM");
      console.log("Date adjusted to next top of the hour:", minDate);
    }
  }, []); // Empty dependency array ensures this only runs once on mount

  const change = (changeBy: number, hourOrMin: "hours" | "minutes") => {
    const prevDate = date;
    const calculatedValue = getDateByType(prevDate as any, hourOrMin);
    const newValue = getArrowByType(calculatedValue, changeBy, hourOrMin);
    const tempDate = new Date(prevDate as any);
    const newDate = setDateByType(tempDate, newValue, hourOrMin, period);

    // Check if the new date is in the past
    const adjustedDate = adjustToMinimumAllowedDate(newDate);

    const hours = adjustedDate.getHours();
    setPeriod(hours < 12 ? "AM" : "PM");
    setDate(adjustedDate);

    // Show toast if the date was adjusted
    if (adjustedDate.getTime() !== newDate.getTime()) {
      toast.info("Time adjusted to the earliest available slot");
    }
  };
  const handleTogglePeriod = () => {
    if (!date) return;
    setPeriod((currentPeriod) => {
      const targetPeriod = currentPeriod === "AM" ? "PM" : "AM";
      const hours = date.getHours();
      let newDate = date;

      if (hours > 12 && targetPeriod === "AM") {
        newDate = subHours(date, 12);
      } else if (hours < 12 && targetPeriod === "PM") {
        newDate = addHours(date, 12);
      }

      // Check if the new date is in the past
      const adjustedDate = adjustToMinimumAllowedDate(newDate);

      if (adjustedDate.getTime() !== newDate.getTime()) {
        // If adjusted, we need to recalculate the period
        const adjustedHours = adjustedDate.getHours();
        const adjustedPeriod = adjustedHours < 12 ? "AM" : "PM";
        setDate(adjustedDate);
        toast.info("Time adjusted to the earliest available slot");
        return adjustedPeriod;
      }

      setDate(newDate);
      return targetPeriod;
    });
  };
  return (
    <div className={styles.pickerContainer}>
      <div className={styles.eachItem}>
        <LongPressButton onChange={change} amount={1} type="hours" />
        <TimePickerInput
          className={styles.input}
          picker="12hours"
          period={period}
          setPeriod={setPeriod}
          date={date}
          setDate={setDate}
          ref={hourRef}
          onRightFocus={() => minuteRef.current?.focus()}
        />
        <LongPressButton onChange={change} amount={-1} type="hours" />
      </div>
      <div className={styles.eachItem}>
        <LongPressButton onChange={change} amount={1} type="minutes" />
        <TimePickerInput
          picker="minutes"
          id="minutes12"
          date={date}
          setPeriod={setPeriod}
          setDate={setDate}
          ref={minuteRef}
          onLeftFocus={() => hourRef.current?.focus()}
          onRightFocus={() => secondRef.current?.focus()}
        />
        <LongPressButton onChange={change} amount={-1} type="minutes" />
      </div>
      <div className={styles.eachItem}>
        <div onClick={handleTogglePeriod} className={styles.arrowContainer}>
          <Arrow style={{ transform: "rotate(180deg)" }} />
        </div>
        <Input
          className={cn(
            "w-[48px] border-none text-center font-mono text-base tabular-nums caret-transparent focus:bg-accent focus:text-accent-foreground [&::-webkit-inner-spin-button]:appearance-none",
            styles.input
          )}
          value={period}
          onChange={(e) => {
            e.preventDefault();
          }}
          inputMode="decimal"
        />
        <div onClick={handleTogglePeriod} className={styles.arrowContainer}>
          <Arrow />
        </div>
      </div>
    </div>
  );
}
