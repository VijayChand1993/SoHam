import { FormEvent, useState } from "react";
import { X } from "lucide-react";

import { useAuth } from "../auth/AuthContext";

export function AuthModal({
  onClose,
  onSuccess
}: {
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("test@test.com");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("test@test.com");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (mode === "signup") {
        await signup({
          display_name: displayName.trim(),
          email: email.trim(),
          password,
          phone_number: phoneNumber.trim() || null
        });
      } else {
        await login({ email: email.trim(), password });
      }
      onSuccess?.();
      onClose();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center bg-[#120843]/45 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-5 text-[#100943] shadow-[0_22px_60px_rgba(20,12,54,0.28)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">
            {mode === "signup" ? "Create Account" : "Login"}
          </h2>
          <button
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-md hover:bg-[#f0eaf5]"
            type="button"
            onClick={onClose}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form className="grid gap-3" onSubmit={handleSubmit}>
          {mode === "signup" ? (
            <>
              <label className="grid gap-1.5 text-sm font-bold">
                <span>
                  Display name <span className="text-[#b42318]">*</span>
                </span>
                <input
                  className="min-h-10 rounded-md border border-[#c8bfd4] px-3"
                  required
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-bold">
                Phone number <span className="font-semibold text-[#6c6478]">(optional)</span>
                <input
                  className="min-h-10 rounded-md border border-[#c8bfd4] px-3"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                />
              </label>
            </>
          ) : null}

          <label className="grid gap-1.5 text-sm font-bold">
            <span>
              Email <span className="text-[#b42318]">*</span>
            </span>
            <input
              className="min-h-10 rounded-md border border-[#c8bfd4] px-3"
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-bold">
            <span>
              Password <span className="text-[#b42318]">*</span>
            </span>
            <input
              className="min-h-10 rounded-md border border-[#c8bfd4] px-3"
              minLength={8}
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error ? <div className="text-sm font-semibold text-[#b42318]">{error}</div> : null}

          <button
            className="min-h-10 rounded-md bg-[#3510cb] px-4 font-extrabold text-white disabled:opacity-65"
            disabled={isSubmitting}
            type="submit"
          >
            {mode === "signup" ? "Sign Up" : "Login"}
          </button>
        </form>

        <button
          className="mt-4 text-sm font-bold text-[#3510cb]"
          type="button"
          onClick={() => {
            setError("");
            setMode(mode === "signup" ? "login" : "signup");
          }}
        >
          {mode === "signup" ? "Already have an account? Login" : "New here? Sign up"}
        </button>
      </div>
    </div>
  );
}
