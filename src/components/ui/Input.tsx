'use client';

import { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode, forwardRef } from 'react';
import { cn } from '@/lib/utils';
import styles from './Input.module.css';

interface BaseInputProps {
  label?: string;
  error?: string;
  icon?: ReactNode;
  required?: boolean;
}

type InputProps = BaseInputProps & InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = BaseInputProps & TextareaHTMLAttributes<HTMLTextAreaElement>;
type SelectProps = BaseInputProps & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode };

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, required, className, ...props }, ref) => {
    return (
      <div className={cn(styles.wrapper, !!error && styles.hasError, !!icon && styles.hasIcon, className)}>
        {label && (
          <label className={styles.label}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </label>
        )}
        <div className={styles.inputWrapper}>
          {icon && <span className={styles.icon}>{icon}</span>}
          <input ref={ref} className={styles.input} {...props} />
        </div>
        {error && <span className={styles.error}>{error}</span>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, required, className, ...props }, ref) => {
    return (
      <div className={cn(styles.wrapper, !!error && styles.hasError, className)}>
        {label && (
          <label className={styles.label}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </label>
        )}
        <textarea ref={ref} className={cn(styles.input, styles.textarea)} {...props} />
        {error && <span className={styles.error}>{error}</span>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, required, className, children, ...props }, ref) => {
    return (
      <div className={cn(styles.wrapper, !!error && styles.hasError, className)}>
        {label && (
          <label className={styles.label}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </label>
        )}
        <select ref={ref} className={cn(styles.input, styles.select)} {...props}>
          {children}
        </select>
        {error && <span className={styles.error}>{error}</span>}
      </div>
    );
  }
);
Select.displayName = 'Select';
