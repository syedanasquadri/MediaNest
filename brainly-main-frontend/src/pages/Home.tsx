import { Link } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { MediaIcon } from "../components/dashboard/Icons";
import { NestLogo } from "../components/dashboard/NestLogo";
import { Speckles } from "../components/dashboard/Speckles";
import { PhoneDemo } from "../components/landing/PhoneDemo";
import { APP_NAME } from "../lib/brand";
import { getToken } from "../lib/auth";
import { MEDIA_LABELS, type MediaType } from "../lib/media";

const STEPS = [
  { title: "Paste a link", body: "Copy a link from YouTube, Instagram, LinkedIn, X or any article, and paste it into the search bar." },
  { title: "It lands in your feed", body: "The title, picture and site are filled in for you. Add a few tags so it’s easy to find later." },
  { title: "Scroll back through it", body: "Browse your saves like a feed, play videos in place, heart the best ones and search everything." },
];

const SOURCES: MediaType[] = ["youtube", "instagram", "linkedin", "twitter", "link"];

const PRIMARY = "inline-flex h-12 items-center rounded-xl bg-yolk px-6 font-semibold text-twig transition hover:brightness-95 active:scale-[0.98]";
const SECONDARY = "inline-flex h-12 items-center rounded-xl px-5 font-semibold transition hover:bg-white/50 active:scale-[0.98]";

export function Home() {
  const signedIn = !!getToken();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white font-body text-twig">
        <section className="relative overflow-hidden bg-egg">
          <Speckles />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <header className="flex items-center gap-2 py-5">
              <NestLogo />
              <nav className="ml-auto flex items-center gap-1">
                {signedIn ? (
                  <Link to="/dashboard" className={PRIMARY}>Open your feed</Link>
                ) : (
                  <>
                    <Link to="/signin" className={SECONDARY}>Sign in</Link>
                    <Link to="/signup" className={`${PRIMARY} hidden sm:inline-flex`}>Create account</Link>
                  </>
                )}
              </nav>
            </header>

            <div className="grid items-center gap-12 pb-16 pt-8 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pb-24">
              <div>
                <h1 className="max-w-xl font-display text-[44px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-7xl">Everything you save, in one feed.</h1>
                <p className="mt-6 max-w-lg text-lg leading-relaxed sm:text-xl">
                  Save videos, articles and posts from anywhere. Then scroll back through them like a social feed, instead of losing them in bookmarks.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  <Link to={signedIn ? "/dashboard" : "/signup"} className={PRIMARY}>{signedIn ? "Open your feed" : "Create your account"}</Link>
                  {!signedIn && <Link to="/signin" className={SECONDARY}>I already have one</Link>}
                </div>
                <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-2" aria-label="Works with">
                  {SOURCES.map((type) => (
                    <li key={type} className="flex items-center gap-2 font-medium">
                      <MediaIcon type={type} className="size-5" /> {type === "link" ? "Any article" : MEDIA_LABELS[type]}
                    </li>
                  ))}
                </ul>
              </div>
              <PhoneDemo />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="max-w-lg font-display text-4xl font-bold leading-tight tracking-[-0.03em]">How it works</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="egg-shape grid h-14 w-12 place-items-center bg-egg font-display text-2xl font-bold">{i + 1}</span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 max-w-xs leading-relaxed text-twig-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-twig text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-4xl font-bold tracking-[-0.03em]">Stop losing good links.</h2>
              <p className="mt-2 text-white/75">It’s free, and takes a minute to set up.</p>
            </div>
            <Link to={signedIn ? "/dashboard" : "/signup"} className={PRIMARY}>{signedIn ? "Open your feed" : "Create your account"}</Link>
          </div>
        </section>

        <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-8 text-sm text-twig-soft sm:px-6">
          <span>{APP_NAME}</span>
          <span>
            Built by{" "}
            <a href="https://github.com/syedanasquadri" target="_blank" rel="noopener noreferrer" className="font-semibold text-twig underline-offset-4 hover:underline">Syed Anas Quadri</a>
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
}
