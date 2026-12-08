import { useEffect, useRef } from "react";
import { Link, useLoaderData, type LinksFunction, type MetaFunction } from "react-router";

import { Customize, Screens } from "~/components/thames/product-sections";
import { mountThames } from "~/components/thames/scripts";
import { Demo, Hero, Offline, WatchOffline, Yours } from "~/components/thames/sections";
import "~/components/thames/thames.css";
import { pageMeta, projectOgImage } from "~/lib/seo";
import { HominemAuthEnv } from "~/lib/server/env";

export const links: LinksFunction = () => [
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@1,400&display=swap",
  },
];

export const meta: MetaFunction = () =>
  pageMeta({
    title: "Thames | Ponti Studios",
    description:
      "Let your thoughts flow. Thames is a voice-first AI for iPhone and Apple Watch that keeps working when your signal doesn’t.",
    path: "/thames",
    image: projectOgImage("thames"),
  });

export function loader() {
  return { apiUrl: HominemAuthEnv.parse(process.env).HOMINEM_API_URL };
}

export default function Thames() {
  const { apiUrl } = useLoaderData<typeof loader>();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => mountThames(root.current!), []);

  return (
    <div className="thames" ref={root}>
      <nav aria-label="Thames">
        <div className="bar">
          <a className="logo" href="#top" aria-label="Thames, top of page">
            <canvas id="oLogo" width="44" height="44" />
            Thames
          </a>
          <div className="links">
            <a className="l" href="#demo">
              Try it
            </a>
            <a className="l" href="#watch">
              Watch
            </a>
            <a className="l" href="#yours">
              Yours
            </a>
            <a className="btn" href="#join">
              Join TestFlight
            </a>
          </div>
        </div>
      </nav>

      <div id="top">
        <Hero />
        <Demo />
        <Screens />
        <WatchOffline />
        <Offline />
        <Yours />
        <Customize />

        <section className="end" id="join">
          <div className="orbS rv">
            <canvas id="oEnd" width="440" height="440" role="img" aria-label="The Thames orb" />
          </div>
          <form className="invite rv" id="invite" data-api={apiUrl} noValidate>
            <label className="sr" htmlFor="inviteEmail">
              Work email
            </label>
            <input
              id="inviteEmail"
              type="email"
              name="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@work.com"
              required
            />
            <button className="btn" type="submit">
              Email me the invite
            </button>
          </form>
          <span className="note" id="inviteNote" role="status" aria-live="polite" />
        </section>
      </div>

      <div className="wrap">
        <footer>
          <span>Thames · iPhone and Apple Watch · iOS 18 or later</span>
          <Link className="by" to="/privacy/thames">
            Privacy
          </Link>
        </footer>
      </div>
    </div>
  );
}
