import { projects } from "~/data/projects";

const thames = projects.find((project) => project.slug === "thames")!;

/** Real screens from the app: the clip first, then stills. */
export function Screens() {
  const { video, screenshots = [] } = thames;
  return (
    <section className="pad" id="screens">
      <div className="wrap">
        <div className="head">
          <h2 className="rv">On your iPhone.</h2>
        </div>
        <div className="shots" tabIndex={0} role="group" aria-label="Thames screens">
          {video ? (
            <div className="shot">
              <video
                muted
                loop
                playsInline
                controls
                preload="none"
                poster={video.still}
                width={540}
                height={1174}
                aria-label={video.label}
              >
                <source src={video.webm} type="video/webm" />
                <source src={video.src} type="video/mp4" />
              </video>
            </div>
          ) : null}
          {screenshots.map((src, index) => (
            <div className="shot" key={src}>
              <img
                src={src}
                alt={`Thames screen ${index + 1}`}
                width={660}
                height={1434}
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One phone screenshot per setting. */
export function Customize() {
  const { customize } = thames;
  if (!customize) return null;
  return (
    <section className="pad" id="customize">
      <div className="wrap">
        <div className="head">
          <h2 className="rv">{customize.title}</h2>
          <p className="lede rv">{customize.intro}</p>
        </div>
        <ul className="grid">
          {customize.items.map((item) => (
            <li key={item.shot}>
              <div className="shot">
                <img
                  src={`/screenshots/customize/${item.shot}.webp`}
                  alt={`Thames ${item.title} screen`}
                  width={660}
                  height={1434}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <h3>{item.title}</h3>
              <p>{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
