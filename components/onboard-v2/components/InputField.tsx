
import React, { InputHTMLAttributes, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string | React.ReactNode;
  className?: string;
  prefixText?: string;
  internalPrefix?: string;
  urlStyle?: boolean;
  fixedPrefix?: string;
}
const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(({
  label,
  helperText,
  error,
  className,
  prefixText,
  internalPrefix,
  urlStyle,
  fixedPrefix,
  ...props
}, ref) => {
  const inputRef: any = useRef<HTMLInputElement>(null);

  // Effect to scroll input to the end when value changes
  useEffect(() => {
    if (fixedPrefix && inputRef.current && typeof props.value === 'string') {
      // Scroll to end to ensure the last character is visible
      inputRef.current.scrollLeft = inputRef.current.scrollWidth;
    }
  }, [props.value, fixedPrefix]);
  return <div className={cn("space-y-2", className)}>
        {label && <label className="block text-sm font-medium text-gray-700 text-black" htmlFor={props.id}>
            {label}
          </label>}
        
        <div className="relative">
          {prefixText && !urlStyle && !fixedPrefix && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 sm:text-sm">{prefixText}</span>
            </div>}
          
          {internalPrefix && !urlStyle && !fixedPrefix && <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none border-r border-gray-300 text-black">
              <span className="text-gray-700 px-3 py-2 sm:text-sm whitespace-nowrap bg-gray-100 h-full rounded-l-xl">{internalPrefix}</span>
            </div>}
          
          {fixedPrefix && <div className="flex h-10 w-full rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-0">
              <span className="flex items-center px-3 py-2 text-sm text-gray-700 bg-transparent border-r border-gray-200">{fixedPrefix}</span>
              <input className={cn("flex w-full px-3 py-2 text-sm bg-transparent border-0 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50 text-black", error ? "text-red-500" : "")} ref={node => {
          // Assign both refs - the forwarded one and our local one
          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
          inputRef.current = node;
        }} {...props} />
            </div>}
          
          {urlStyle && internalPrefix && !fixedPrefix ? <div className="flex h-10 w-full rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-0">
              <span className="flex items-center px-3 py-2 text-sm text-gray-500 bg-gray-50 border-r border-gray-200 text-black">{internalPrefix}</span>
              <input className={cn("flex w-full px-3 py-2 text-sm bg-transparent border-0 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50 text-black", error ? "text-red-500" : "")} ref={ref} {...props} />
            </div> : !fixedPrefix && <input className={cn("flex h-10 w-full rounded-xl border bg-transparent px-4 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 text-black", error ? "border-red-500 focus-visible:ring-red-500" : "border-input", prefixText ? "pl-10" : "", internalPrefix && !urlStyle ? `pl-[${internalPrefix.length * 8 + 24}px]` : "")} ref={ref} {...props} />}
        </div>
        
        {helperText && !error && <p className="text-xs text-gray-500 mt-1">{helperText}</p>}
        
        {/* Remove the duplicate error display here */}
      </div>;
});
InputField.displayName = 'InputField';
export default InputField;
