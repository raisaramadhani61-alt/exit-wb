import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Field({
  label,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-navy">
        {label}
      </label>
      <input id={id} className="auth-input" {...props} />
    </div>
  );
}
export function PasswordField({
  label = "Kata sandi",
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string; id: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-navy">
        {label}
      </label>
      <div className="auth-password">
        <input
          id={id}
          className="auth-input"
          type={show ? "text" : "password"}
          maxLength={128}
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          className="mr-2 shrink-0"
          onClick={() => setShow(!show)}
          aria-label={show ? `Sembunyikan ${label.toLowerCase()}` : `Lihat ${label.toLowerCase()}`}
          title={show ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
        >
          {show ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    </div>
  );
}
