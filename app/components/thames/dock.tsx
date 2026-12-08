import { DockNav } from "@ponti-studios/ui/navigation";
import { Mic, SlidersHorizontal, Smartphone, Watch } from "lucide-react";
import { useEffect, useState } from "react";

const ITEMS = [
  { id: "demo", label: "Try it", Icon: Mic },
  { id: "screens", label: "Screens", Icon: Smartphone },
  { id: "watch", label: "Watch", Icon: Watch },
  { id: "yours", label: "Yours", Icon: SlidersHorizontal },
];

/** The section crossing the middle of the screen, so the dock can mark it. */
function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? null : current));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { id } of ITEMS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return active;
}

/**
 * The shared DockNav, dressed in the studio's paper. It sits outside `.thames` so the page's own
 * element styles don't override the kit's.
 */
export function ThamesDock() {
  const active = useActiveSection();

  return (
    <DockNav
      ariaLabel="Thames"
      brand={false}
      className="thamesDock z-30"
      items={[
        {
          href: "#top",
          label: "Thames",
          icon: <canvas id="oLogo" width="56" height="56" className="size-7" />,
        },
        ...ITEMS.map(({ id, label, Icon }) => ({
          href: `#${id}`,
          label,
          icon: <Icon aria-hidden="true" className="size-5" />,
          active: active === id,
        })),
      ]}
      account={
        <a
          href="#join"
          className="bg-foreground text-background flex h-11 items-center rounded-full px-4 text-sm font-semibold whitespace-pre"
        >
          Join<span className="max-sm:hidden"> TestFlight</span>
        </a>
      }
    />
  );
}
