import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PersonColor } from "@/lib/format";
import { firstName } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Label, control, hint and error, always in that order. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-[0.95rem] font-bold text-graphite">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-pencil">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-bold text-correction"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/** ARIA wiring between a control and its hint or error. */
export function a11yProps(id: string, error?: string, hasHint?: boolean) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error
      ? `${id}-error`
      : hasHint
        ? `${id}-hint`
        : undefined,
  } as const;
}

/** BRL amount input: numeric keyboard and a fixed "R$" on the left. */
export function MoneyInput({
  id,
  name,
  defaultValue,
  error,
  autoFocus,
  onChange,
}: {
  id: string;
  name: string;
  defaultValue?: string;
  error?: string;
  autoFocus?: boolean;
  onChange?: (text: string) => void;
}) {
  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-bold text-pencil"
      >
        R$
      </span>
      <Input
        {...a11yProps(id, error)}
        name={name}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className="money h-14 pl-11 text-2xl font-bold text-ink"
      />
    </div>
  );
}

export type PersonOption = {
  userId: string;
  name: string;
  color: PersonColor;
  emoji?: string | null;
  /** Has no shares: shown with the outlined avatar. */
  viewer?: boolean;
};

/**
 * Pick one of the group's members with large radio chips.
 * With no initial value nothing is selected, and picking one is required.
 */
export function PersonPicker({
  name,
  legend,
  options,
  initialValue,
  error,
  onChange,
}: {
  name: string;
  legend: string;
  options: PersonOption[];
  initialValue?: string;
  error?: string;
  onChange?: (userId: string) => void;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      className="flex flex-col gap-2"
    >
      <legend className="mb-1.5 text-[0.95rem] font-bold text-graphite">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.userId}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-rule py-1 pr-4 pl-1 text-base",
              "has-checked:border-ink has-checked:bg-secondary has-checked:font-bold has-checked:text-ink",
              "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.userId}
              defaultChecked={initialValue === o.userId}
              onChange={onChange ? () => onChange(o.userId) : undefined}
              className="sr-only"
            />
            <Avatar
              name={o.name}
              color={o.color}
              emoji={o.emoji}
              viewer={o.viewer}
              size="sm"
            />
            {firstName(o.name)}
          </label>
        ))}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-bold text-correction"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
