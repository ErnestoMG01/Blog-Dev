import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const views = [
  ["01", "Landing", "/"],
  ["02", "Blog", "/blog"],
  ["03", "Studio", "/studio"],
] as const;

export default function ProgressRail({
  label,
  allowTheme = false,
}: {
  label: string;
  allowTheme?: boolean;
}) {
  const [progress, setProgress] = useState(0);
  const [section, setSection] = useState(label);
  const [twilight, setTwilight] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ernesto-theme");
    if (savedTheme === "twilight") {
      document.documentElement.dataset.theme = "twilight";
      setTwilight(true);
    }
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
      setProgress(nextProgress);
      document.documentElement.style.setProperty("--page-progress", `${nextProgress / 100}`);
      const visible = [...document.querySelectorAll<HTMLElement>("[data-chapter]")]
        .reverse()
        .find((node) => node.getBoundingClientRect().top <= window.innerHeight * 0.45);
      if (visible?.dataset.chapter) setSection(visible.dataset.chapter);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const toggleTheme = () => {
    const next = !twilight;
    setTwilight(next);
    if (next) {
      document.documentElement.dataset.theme = "twilight";
      window.localStorage.setItem("ernesto-theme", "twilight");
    } else {
      delete document.documentElement.dataset.theme;
      window.localStorage.setItem("ernesto-theme", "day");
    }
  };

  return (
    <>
      <div className="progress-head">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
        <span>
          {section.toUpperCase()} — {progress}%
        </span>
      </div>
      <nav className="view-rail" aria-label="Cambiar de vista">
        <span className="rail-mark">EM/</span>
        {views.map(([number, name, href]) => (
          <Link to={href} key={href} title={name}>
            <b>{number}</b>
            <span>{name}</span>
          </Link>
        ))}
        {allowTheme && (
          <button type="button" className="rail-action" onClick={toggleTheme} title="Cambiar tema">
            <b>{twilight ? "D" : "N"}</b>
            <span>{twilight ? "Modo día" : "Modo oscuro"}</span>
          </button>
        )}
        <Link className="rail-action admin-rail-link" to="/studio" title="Acceso administrador">
          <b>🔒</b>
          <span>Admin</span>
        </Link>
        <button
          type="button"
          className="rail-action"
          title="Volver arriba"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <b>↑</b>
          <span>Arriba</span>
        </button>
      </nav>
    </>
  );
}
