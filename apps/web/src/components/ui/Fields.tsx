import {
  cloneElement,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

type ControlProps = {
  id?: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
};

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function describedBy(...ids: Array<string | undefined>) {
  return ids.filter(Boolean).join(" ") || undefined;
}

export interface FieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactElement<ControlProps>;
}

export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  className,
  children,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const control = cloneElement(children, {
    id,
    required: required || children.props.required || undefined,
    "aria-invalid": error ? true : children.props["aria-invalid"],
    "aria-describedby": describedBy(children.props["aria-describedby"], hintId, errorId),
  });

  return (
    <div className={classes("ui-field", Boolean(error) && "ui-field--invalid", className)}>
      <label className="ui-field__label" htmlFor={id}>
        <span>{label}</span>
        {required && (
          <>
            <span className="ui-field__required" aria-hidden="true">
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>
      {hint && (
        <div className="ui-field__hint" id={hintId}>
          {hint}
        </div>
      )}
      {control}
      {error && (
        <div className="ui-field__error" id={errorId}>
          <span aria-hidden="true">●</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

interface CommonFieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  fieldClassName?: string;
}

export type TextFieldProps = CommonFieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "required">;

export function TextField({
  id,
  label,
  hint,
  error,
  required,
  fieldClassName,
  className,
  type = "text",
  ...props
}: TextFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={fieldClassName}
    >
      <input {...props} type={type} className={classes("ui-field__control", className)} />
    </Field>
  );
}

export type TextAreaFieldProps = CommonFieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "required"> & {
    showCount?: boolean;
  };

export function TextAreaField({
  id,
  label,
  hint,
  error,
  required,
  fieldClassName,
  className,
  showCount = true,
  maxLength,
  value,
  defaultValue,
  ...props
}: TextAreaFieldProps) {
  const textValue = String(value ?? defaultValue ?? "");
  const countId = showCount && maxLength ? `${id}-count` : undefined;

  return (
    <div className="ui-textarea-field">
      <Field
        id={id}
        label={label}
        hint={hint}
        error={error}
        required={required}
        className={fieldClassName}
      >
        <textarea
          {...props}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          aria-describedby={describedBy(props["aria-describedby"], countId)}
          className={classes("ui-field__control", className)}
        />
      </Field>
      {countId && (
        <span className="ui-field__count" id={countId}>
          {textValue.length} of {maxLength} characters
        </span>
      )}
    </div>
  );
}

export type SelectFieldProps = CommonFieldProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "required">;

export function SelectField({
  id,
  label,
  hint,
  error,
  required,
  fieldClassName,
  className,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={fieldClassName}
    >
      <select {...props} className={classes("ui-field__control", className)}>
        {children}
      </select>
    </Field>
  );
}

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}

export function CheckboxField({ id, label, hint, error, className, ...props }: CheckboxFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={classes("ui-check-field", Boolean(error) && "ui-field--invalid", className)}>
      <label htmlFor={id}>
        <input
          {...props}
          id={id}
          type="checkbox"
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={describedBy(props["aria-describedby"], hintId, errorId)}
        />
        <span>
          {label}
          {props.required && <span className="sr-only"> (required)</span>}
        </span>
      </label>
      {hint && <div id={hintId}>{hint}</div>}
      {error && (
        <div className="ui-field__error" id={errorId}>
          {error}
        </div>
      )}
    </div>
  );
}

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  id: string;
  legend: ReactNode;
  name?: string;
  value?: string;
  options: readonly RadioOption[];
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  onChange(value: string): void;
  className?: string;
}

export function RadioGroup({
  id,
  legend,
  name = id,
  value,
  options,
  hint,
  error,
  required,
  onChange,
  className,
}: RadioGroupProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <fieldset
      className={classes("ui-radio-group", Boolean(error) && "ui-field--invalid", className)}
      aria-describedby={describedBy(hintId, errorId)}
    >
      <legend>
        {legend}
        {required && <span className="sr-only"> (required)</span>}
      </legend>
      {hint && <p id={hintId}>{hint}</p>}
      <div className="ui-radio-group__options">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              disabled={option.disabled}
              required={required}
              aria-invalid={error ? true : undefined}
              onChange={() => onChange(option.value)}
            />
            <span>
              <strong>{option.label}</strong>
              {option.description && <small>{option.description}</small>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p className="ui-field__error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

export interface FilterOption {
  value: string;
  label: ReactNode;
}

export interface FilterGroupProps {
  label: ReactNode;
  options: readonly FilterOption[];
  selected: readonly string[];
  mode?: "single" | "multiple";
  controls?: string;
  resultCount?: number;
  resultLabel?: (count: number) => string;
  onChange(values: string[]): void;
  className?: string;
}

export function FilterGroup({
  label,
  options,
  selected,
  mode = "single",
  controls,
  resultCount,
  resultLabel = (count) => `${count} results shown`,
  onChange,
  className,
}: FilterGroupProps) {
  const toggle = (value: string) => {
    if (mode === "single") {
      onChange([value]);
      return;
    }
    onChange(
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    );
  };

  return (
    <div className={classes("ui-filter-group", className)}>
      <fieldset>
        <legend>{label}</legend>
        <div>
          {options.map((option) => {
            const active = selected.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                aria-controls={controls}
                onClick={() => toggle(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      {resultCount !== undefined && (
        <p className="ui-filter-group__status" role="status" aria-live="polite" aria-atomic="true">
          {resultLabel(resultCount)}
        </p>
      )}
    </div>
  );
}
