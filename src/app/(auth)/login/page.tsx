"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ApiClientError,
  getSession,
  login,
  loginDemo,
} from "@/lib/api-client";
import { DEMO_STORE } from "@/lib/mock-data";
import { Icon } from "@/components/ui/Icon";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Spinner } from "@/components/ui/Feedback";

export default function LoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState(DEMO_STORE.canonicalEmail);
  const [password, setPassword] = useState(DEMO_STORE.canonicalPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoDetails, setShowDemoDetails] = useState(false);
  const [loading, setLoading] = useState<"form" | "demo" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getSession()) {
      router.replace("/cases");
      return;
    }
    setChecking(false);
  }, [router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading("form");
    try {
      await login(email, password);
      router.replace("/cases");
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Tidak dapat masuk. Coba lagi.",
      );
      setLoading(null);
    }
  }

  async function handleDemoLogin() {
    if (loading) return;
    setError(null);
    setLoading("demo");
    try {
      await loginDemo();
      router.replace("/cases");
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Mode demo sedang tidak tersedia.",
      );
      setLoading(null);
    }
  }

  if (checking) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas">
        <Spinner size={30} />
      </main>
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col bg-canvas">
      <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col px-5 pb-8 pt-6 sm:px-6 sm:pt-10">
        {/* Bar atas */}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center rounded-full border border-line bg-card px-4 py-2 text-[13px] font-extrabold text-body shadow-sm">
            Simulasi Marketplace
          </span>
          <ThemeToggle />
        </div>

        {/* Identitas brand */}
        <div className="mt-12 flex flex-col items-start gap-4 sm:mt-16">
          <span className="inline-flex h-[68px] w-[68px] items-center justify-center rounded-[20px] bg-primary text-white shadow-[0_18px_38px_-12px_rgba(15,118,110,0.85)] sm:h-[76px] sm:w-[76px]">
            <Icon name="shieldCheck" size={38} strokeWidth={2.1} />
          </span>
          <div>
            <h1 className="text-[42px] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[48px]">
              BelaSeller
            </h1>
            <p className="mt-3 max-w-[36ch] text-[18px] font-medium leading-8 text-muted sm:text-[19px]">
              Sanggahan retur yang rapi, keputusan tetap di tanganmu.
            </p>
          </div>
        </div>

        {/* Kartu formulir */}
        <section className="mt-9 rounded-[28px] border border-line bg-card p-6 shadow-card sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft/70 px-4 py-3 text-[13.5px] font-semibold leading-5 text-danger"
            >
              <Icon name="alertCircle" size={19} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[15px] font-extrabold text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nama@toko.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-[56px] w-full rounded-2xl border-2 border-line bg-card px-5 text-[16px] font-medium text-ink placeholder:font-normal placeholder:text-faint transition focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-[15px] font-extrabold text-ink">
                Kata sandi
              </label>
              <div className="relative flex items-center">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-[56px] w-full rounded-2xl border-2 border-line bg-card px-5 pr-14 text-[16px] font-medium text-ink placeholder:font-normal placeholder:text-faint transition focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-slate-100 hover:text-ink"
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={22} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading !== null}
              className="mt-1 inline-flex h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-primary text-[17px] font-extrabold text-white shadow-[0_14px_30px_-10px_rgba(15,118,110,0.75)] transition hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading === "form" ? (
                <span className="h-5 w-5 rounded-full border-[2.5px] border-white/50 border-t-white animate-spin-slow" />
              ) : (
                "Masuk"
              )}
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading !== null}
              className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-primary/25 bg-primary-softer text-[15.5px] font-extrabold text-primary transition hover:border-primary/45 hover:bg-brand-100/60 active:scale-[0.99] disabled:opacity-70"
            >
              {loading === "demo" ? (
                <span className="h-5 w-5 rounded-full border-[2.5px] border-primary/30 border-t-primary animate-spin-slow" />
              ) : (
                <Icon name="sparkles" size={19} />
              )}
              Masuk Mode Demo
            </button>
          </form>

          {/* Akun demo */}
          <div className="mt-6 border-t border-line pt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13.5px] font-medium leading-6 text-muted">
                Gunakan akun demo untuk mencoba alur kasus sintetis.
              </p>
              <button
                type="button"
                onClick={() => setShowDemoDetails((v) => !v)}
                aria-expanded={showDemoDetails}
                className="shrink-0 rounded-md text-[14.5px] font-extrabold text-primary transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                {showDemoDetails ? "Sembunyikan" : "Lihat akun demo"}
              </button>
            </div>

            {showDemoDetails && (
              <div className="mt-3 flex animate-fade-up flex-col gap-1.5 rounded-2xl border border-line bg-canvas p-4">
                <p className="text-[13.5px] font-extrabold text-ink">
                  Akun Demo: {DEMO_STORE.storeName}
                </p>
                <p className="ds-mono text-[12.5px] text-muted">
                  Email: {DEMO_STORE.canonicalEmail}
                </p>
                <p className="ds-mono text-[12.5px] text-muted">
                  Sandi: {DEMO_STORE.canonicalPassword}
                </p>
                <p className="mt-1 border-t border-line pt-2 text-[12px] leading-5 text-faint">
                  Kredensial toko pada desain: {DEMO_STORE.designEmail} /{" "}
                  {DEMO_STORE.designPassword} — tetap diterima pada mode mock.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Catatan kepercayaan */}
        <footer className="mt-auto flex items-center justify-center gap-2.5 pt-10 text-center">
          <Icon name="shieldCheck" size={22} className="shrink-0 text-primary" />
          <p className="text-[13.5px] font-extrabold leading-5 text-body">
            Agen membantu menyusun bukti. Kamu yang memutuskan.
          </p>
        </footer>
      </div>
    </main>
  );
}
