import type { CSSProperties } from "react";

/* Markup from the Thames landing site. The scripts in ./scripts bring it to life. */

export function Hero() {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="heroOrb enter" style={{ "--d": ".15s" } as CSSProperties} id="heroOrbBox">
          <canvas
            id="oHero"
            width="880"
            height="880"
            role="img"
            aria-label="The Thames orb: a sphere of coloured dots that moves like a voice"
          ></canvas>
        </div>
        <h1 className="enter">
          Let your
          <br />
          <span>thoughts flow.</span>
        </h1>
        <div className="cta enter" style={{ "--d": ".2s" } as CSSProperties}>
          <a className="btn" href="#join">
            Join the TestFlight
          </a>
        </div>
      </div>
      <div className="scrollhint">Scroll</div>
    </section>
  );
}

export function Demo() {
  return (
    <section className="pad" id="demo">
      <div className="wrap demo">
        <div className="side">
          <div className="eyebrow rv">Try it</div>
          <h2 className="rv">Say something.</h2>
        </div>
        <div className="rv" style={{ "--d": ".1s" } as CSSProperties}>
          <div className="phone plus" id="demoPhone">
            <div className="notch"></div>
            <div className="scr hist" id="scrHist">
              <h3>History</h3>
              <div className="srch">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M16 16l4 4" />
                </svg>
                Search conversations
              </div>
              <div className="hlist" id="hList"></div>
            </div>
            <div className="dim"></div>
            <div className="scr conv" id="scrConv">
              <div className="ph-hdr">
                <button className="glass" id="dBack" aria-label="History">
                  ‹
                </button>
                <div className="cost" id="dCost">
                  $0.000
                </div>
                <button className="glass p" id="dNew" aria-label="New conversation">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </div>
              <div className="pill" id="dPill">
                <i id="dDot"></i>
                <span id="dPillT">Conversation</span>
              </div>
              <div className="fadeTop"></div>
              <div className="thread" id="dThread" aria-live="polite"></div>
            </div>
            <div className="extras" id="dExtras">
              <div className="gl">
                <span id="dStatusT">Tap to send</span>
                <span className="tm" id="dTime">
                  0:00
                </span>
              </div>
              <button className="gl cancel" id="dCancel">
                Cancel
              </button>
            </div>
            <div className="dock" id="dDock">
              <button className="orbBox await" id="dOrb" aria-label="Start a new conversation">
                <canvas id="oDock" width="400" height="400"></canvas>
              </button>
              <span className="dplus" aria-hidden="true">
                +
              </span>
              <span className="dtext">
                <b id="dLbl">Ready</b>
                <span className="dline" id="dHint">
                  Tap to talk
                </span>
              </span>
            </div>
            <button className="gl pausePill" id="dPause" aria-label="Pause">
              <svg
                id="dPauseG"
                width="11"
                height="12"
                viewBox="0 0 11 12"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="1" y="1" width="3" height="10" rx="1" />
                <rect x="7" y="1" width="3" height="10" rx="1" />
              </svg>
              <span className="tm" id="dPauseT">
                0:00
              </span>
            </button>
          </div>
        </div>
        <div className="below rv">
          <div className="chipsWrap">
            <div className="chips" role="group" aria-label="What to say" id="chips"></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WatchOffline() {
  return (
    <section className="pad" id="watch">
      <div className="wrap">
        <div className="head">
          <h2 className="rv">Always at hand.</h2>
        </div>
        <div className="duo">
          <div className="tile rv watchTile">
            <div className="watchStage">
              <button
                type="button"
                className="watch"
                id="watchFace"
                aria-label="Apple Watch. Tap to talk"
              >
                <canvas id="oWatch" width="208" height="208"></canvas>
                <span className="wl" id="wLbl">
                  Tap to talk
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Offline() {
  return (
    <section className="pad" id="offline">
      <div className="wrap">
        <div className="head">
          <h2 className="rv">No service. No problem.</h2>
        </div>
        <div className="duo">
          <div className="tile tubeTile rv">
            <p className="sr">
              With no service, Thames saves your turn on the iPhone and sends it when you are back
              online.
            </p>
            <canvas
              className="scene"
              id="tubeCanvas"
              width="1280"
              height="520"
              role="img"
              aria-label="A Tube carriage. The display shows Recording, then flashes Waiting for service while the train is in a tunnel, then shows Sent."
            ></canvas>
            <div className="clip">
              <div className="wv" id="tubeBars" aria-hidden="true"></div>
              <div className="bub me" id="tubeMe"></div>
              <div className="bub bot" id="tubeBot"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Yours() {
  return (
    <section
      className="pad"
      id="yours"
      style={
        { background: "linear-gradient(var(--bg), var(--bg2) 30%, var(--bg))" } as CSSProperties
      }
    >
      <div className="wrap">
        <div className="head">
          <h2 className="rv">All yours.</h2>
        </div>
        <div className="trio">
          <div className="card rv">
            <div className="ch">
              <svg className="ico" viewBox="0 0 64 72" width="36" height="40" aria-hidden="true">
                <rect x="10" y="12" width="44" height="52" rx="9" />
                <path d="M20 28h24M20 40h24M20 52h14" />
              </svg>
              <h3>Memory you read.</h3>
            </div>
            <div className="viz">
              <div className="tog">
                <span>Remember me</span>
                <button
                  className="sw"
                  id="memSw"
                  role="switch"
                  aria-checked="true"
                  aria-label="Memory"
                ></button>
              </div>
              <div className="facts" id="facts">
                <div className="fact">
                  <span>Prefers short answers</span>
                  <button aria-label="Delete this fact">
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
                <div className="fact">
                  <span>Cooks on Sundays</span>
                  <button aria-label="Delete this fact">
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
                <div className="fact">
                  <span>Learning Portuguese</span>
                  <button aria-label="Delete this fact">
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="card rv" style={{ "--d": ".08s" } as CSSProperties}>
            <div className="ch">
              <svg className="ico" viewBox="0 0 64 72" width="36" height="40" aria-hidden="true">
                <circle cx="32" cy="38" r="24" />
                <path d="M32 24v28M40 31c-2-3-5-4-8-4-5 0-8 2.500-8 6s3 5 8 6 8 2.500 8 6-3 6-8 6c-3 0-6-1-8-4" />
              </svg>
              <h3>Transparent pricing.</h3>
            </div>
            <div className="viz">
              <div className="bigCost">
                <b id="mTxt">$0.17</b>
                <span>of $5.00 this month</span>
              </div>
              <div className="meter">
                <i id="mBar"></i>
              </div>
              <div className="facts costs">
                <div className="fact">
                  <span>Trip to Lisbon</span>
                  <b>$0.06</b>
                </div>
                <div className="fact">
                  <span>Sourdough starter help</span>
                  <b>$0.04</b>
                </div>
                <div className="fact">
                  <span>Dad’s birthday ideas</span>
                  <b>$0.03</b>
                </div>
              </div>
            </div>
          </div>
          <div className="card rv" style={{ "--d": ".16s" } as CSSProperties}>
            <div className="ch">
              <svg
                className="ico padlock"
                viewBox="0 0 64 72"
                width="36"
                height="40"
                aria-hidden="true"
              >
                <circle className="ring" cx="32" cy="46" r="20" />
                <path className="shackle" d="M20 34V24a12 12 0 0 1 24 0v10" />
                <rect className="body" x="12" y="34" width="40" height="30" rx="9" />
                <circle className="key" cx="32" cy="46" r="3.5" />
                <path className="key" d="M32 49v6" />
              </svg>
              <h3>Private by design.</h3>
            </div>
            <div className="viz">
              <div className="lock">
                <span>History on your iPhone</span>
                <span>Crash reports have no content</span>
                <span>Delete any chat</span>
              </div>
            </div>
          </div>
          <div className="card rv" style={{ "--d": ".24s" } as CSSProperties}>
            <div className="ch">
              <svg className="ico" viewBox="0 0 64 72" width="36" height="40" aria-hidden="true">
                <path d="M10 36v0M20 26v20M32 14v44M44 26v20M54 36v0" />
              </svg>
              <h3>Voice you pick.</h3>
            </div>
            <div className="viz">
              <div className="facts voices">
                <div className="fact voice">
                  <span className="pl" aria-hidden="true"></span>
                  <span>Zephyr</span>
                  <i className="bars" aria-hidden="true">
                    <b></b>
                    <b></b>
                    <b></b>
                    <b></b>
                  </i>
                </div>
                <div className="fact voice">
                  <span className="pl" aria-hidden="true"></span>
                  <span>Puck</span>
                  <i className="bars" aria-hidden="true">
                    <b></b>
                    <b></b>
                    <b></b>
                    <b></b>
                  </i>
                </div>
                <div className="fact voice">
                  <span className="pl" aria-hidden="true"></span>
                  <span>Charon</span>
                  <i className="bars" aria-hidden="true">
                    <b></b>
                    <b></b>
                    <b></b>
                    <b></b>
                  </i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
