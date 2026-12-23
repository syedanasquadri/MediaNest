import { useId, useState, type FormEvent } from "react";
import { motion, MotionConfig } from "motion/react";
import axios from "axios";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { BACKEND_URL } from "../../config";
import { getToken, safeNext, saveToken } from "../../lib/auth";
import { NestLogo } from "../dashboard/NestLogo";
import { Speckles } from "../dashboard/Speckles";
import { EggStack } from "../landing/EggStack";

type Mode = "signin" | "signup";

const COPY = {
  signin: {
    title: "Welcome back",
    intro: "Sign in to see everything you’ve saved.",
    button: "Sign in",
    busy: "Signing in…",
    switchText: "New here?",
    switchLink: "Create an account",
    switchTo: "/signup",
  },
  signup: {
    title: "Create your account",
    intro: "Pick a username and password. You can start saving straight away.",
    button: "Create account",
    busy: "Creating your account…",
    switchText: "Already have an account?",
    switchLink: "Sign in",
    switchTo: "/signin",
  },
};

const FIELD = "h-12 w-full rounded-xl bg-egg-shell px-4 text-base outline-2 outline-offset-0 outline-egg-deep placeholder:text-twig-soft focus:outline";

function errorMessage(mode: Mode, error: unknown): string {
  if (!axios.isAxiosError(error) || !error.response) return "Couldn’t reach the server. Check your connection and try again.";
  const { status, data } = error.response;
  const serverMessage = typeof data?.message === "string" ? data.message : "";
  if (mode === "signup" && status === 409) return "That username is taken. Try another one.";
  if (mode === "signin" && status === 403) return "That username and password don’t match. Check them and try again.";
  // The server explains what's wrong with the username or password, or that there were too many attempts.
  if ((status === 400 || status === 429) && serverMessage) return serverMessage;
  if (status === 400) return "Enter a username and a password.";
  return "Something went wrong on the server. Try again in a minute.";
}

/** Sign-in and sign-up share one page; `mode` changes the words and the request. */
export function AuthPage({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const passwordId = useId();
  const next = params.get("next");
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";

  if (getToken()) return <Navigate to={safeNext(next)} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const name = username.trim();
    if (!name || !password) {
      setError("Enter a username and a password.");
      setAttempt((n) => n + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      // A new account is signed in straight away, so there's no second form to fill in.
      if (mode === "signup") await axios.post(`${BACKEND_URL}/api/v1/signup`, { username: name, password });
      const { data } = await axios.post(`${BACKEND_URL}/api/v1/signin`, { username: name, password });
      saveToken(data.token);
      navigate(safeNext(next), { replace: true });
    } catch (err) {
      setError(errorMessage(mode, err));
      setAttempt((n) => n + 1);
      setBusy(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white font-body text-twig lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <aside className="relative overflow-hidden bg-egg px-4 py-5 sm:px-8 lg:flex lg:flex-col lg:px-12 lg:py-8">
          <Speckles />
          <Link to="/" className="relative inline-block rounded-xl outline-offset-4 outline-twig">
            <NestLogo />
          </Link>
          <div className="relative hidden flex-1 flex-col justify-center lg:flex">
            <p className="max-w-md font-display text-5xl font-bold leading-[1.02] tracking-[-0.035em]">Everything you save, in one feed.</p>
            <EggStack className="mt-12" />
          </div>
        </aside>

        <main className="flex justify-center px-4 py-10 sm:py-16 lg:items-center">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em]">{copy.title}</h1>
            <p className="mt-2 text-twig-soft">{copy.intro}</p>

            <motion.form
              key={attempt}
              onSubmit={submit}
              noValidate
              className="mt-8 grid gap-4"
              animate={attempt ? { x: [0, -10, 9, -6, 4, 0] } : undefined}
              transition={{ duration: 0.4 }}
            >
              <label className="grid gap-1.5">
                <span className="font-semibold">Username</span>
                <input
                  aria-describedby={mode === "signup" ? `${passwordId}-user-hint` : undefined}
                  className={FIELD}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus={attempt === 0}
                />
                {mode === "signup" && <span id={`${passwordId}-user-hint`} className="text-sm text-twig-soft">3 to 32 letters, numbers, dots, dashes or underscores.</span>}
              </label>
              <div className="grid gap-1.5">
                <label htmlFor={passwordId} className="font-semibold">Password</label>
                <span className="relative">
                  <input
                    id={passwordId}
                    className={`${FIELD} pr-20`}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    aria-describedby={mode === "signup" ? `${passwordId}-hint` : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-1 my-auto h-10 rounded-lg px-3 text-sm font-semibold text-egg-deep transition hover:bg-white"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
                {mode === "signup" && <span id={`${passwordId}-hint`} className="text-sm text-twig-soft">At least 8 characters.</span>}
              </div>

              {error && (
                <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-red-50 px-4 py-3 text-red-800">
                  {error}
                </motion.p>
              )}

              <button type="submit" disabled={busy} className="mt-2 h-12 rounded-xl bg-yolk font-semibold transition hover:brightness-95 active:scale-[0.98] disabled:opacity-70">
                {busy ? copy.busy : copy.button}
              </button>
            </motion.form>

            <p className="mt-6 text-twig-soft">
              {copy.switchText}{" "}
              <Link to={copy.switchTo + nextQuery} className="font-semibold text-egg-deep underline-offset-4 hover:underline">{copy.switchLink}</Link>
            </p>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
