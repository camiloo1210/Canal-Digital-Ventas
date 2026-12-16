'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NEW_PASSWORD_INPUT } from '@/lib/input-attributes';
import { cn } from '@/lib/utils';

export interface PasswordFieldProps {
  id?: string;
  name?: string;
  mode?: 'new' | 'current';
  label: string;
  hint?: string;
  labelAction?: React.ReactNode;
  placeholder?: string;
  showLabel: string;
  hideLabel: string;
  value: string;
  error?: string;
  disabled?: boolean;
  enterKeyHint?: 'next' | 'done';
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function PasswordField({
  id = 'password',
  name = 'password',
  mode = 'new',
  label,
  hint,
  labelAction,
  placeholder,
  showLabel,
  hideLabel,
  value,
  error,
  disabled = false,
  enterKeyHint = 'next',
  inputRef,
  onChange,
  onBlur,
}: PasswordFieldProps): React.JSX.Element {
  const [visible, setVisible] = useState(false);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const hasError = Boolean(error);
  const describedByIds: string[] = [];
  if (hint) describedByIds.push(hintId);
  if (hasError) describedByIds.push(errorId);
  const describedBy = describedByIds.length > 0 ? describedByIds.join(' ') : undefined;

  const credentialAttrs =
    mode === 'new'
      ? NEW_PASSWORD_INPUT
      : {
          maxLength: NEW_PASSWORD_INPUT.maxLength,
          autoComplete: 'current-password',
        };

  return (
    <Field data-invalid={hasError ? 'true' : undefined} className="gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAction}
        {!labelAction && hint && (
          <span id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
      {labelAction && hint && (
        <span id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </span>
      )}
      <div className="relative">
        <Input
          ref={inputRef}
          id={id}
          name={name}
          {...credentialAttrs}
          type={visible ? 'text' : 'password'}
          required
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          enterKeyHint={enterKeyHint}
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={describedBy}
          onChange={(e: React.ChangeEvent<HTMLInputElement>): void => onChange(e.target.value)}
          onBlur={onBlur}
          className="h-11 pr-11 text-base md:text-sm"
        />
        <button
          type="button"
          onClick={(): void => setVisible((prev: boolean): boolean => !prev)}
          disabled={disabled}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className={cn(
            'absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none cursor-pointer disabled:pointer-events-none disabled:opacity-50',
          )}
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
