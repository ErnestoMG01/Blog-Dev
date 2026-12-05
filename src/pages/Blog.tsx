import {
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BlockProgress from "../components/BlockProgress";
import ProgressRail from "../components/ProgressRail";
import SEO from "../components/SEO";
import { portfolioService } from "../api/portfolio.service";
import { postsService, type Post } from "../api/posts.service";
import {
  DEFAULT_MANAGED_LANDINGS,
  DEFAULT_PORTFOLIO_SECTIONS,
  type ManagedLanding,
  type PortfolioItem,
  type PortfolioSection,
} from "../types/portfolio";

const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}assets/${fileName}`;

const TEMP_PROJECT_IMAGES = [
  assetPath("temp-proj-stats.jpg"),
  assetPath("temp-proj-agrodata.jpg"),
  assetPath("temp-proj-nomina.jpg"),
];

const TEMP_BLOG_THUMBNAILS = [
  assetPath("temp-blog-01-api.jpg"),
  assetPath("temp-blog-02-python.jpg"),
  assetPath("temp-blog-03-ui.jpg"),
  assetPath("temp-blog-04-db.jpg"),
  assetPath("temp-blog-05-cicd.jpg"),
  assetPath("temp-blog-06-ai.jpg"),
];

const resolveMediaUrl = (url?: string | null, fallback?: string): string | null => {
  const raw = url?.trim();
  if (!raw) return fallback ?? null;
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  if (raw.startsWith(import.meta.env.BASE_URL)) return raw;
  return `${import.meta.env.BASE_URL}${raw.replace(/^\/+/, "")}`;
};

const scrollToId = (id: string, event?: MouseEvent) => {
  if (event) event.preventDefault();
  const clean = id.replace(/^#/, "");
  if (clean === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  document.getElementById(clean)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function SectionHeading({ section, index }: { section: PortfolioSection; index: number }) {
  return (
    <header className="story-heading" data-reveal>
      <span>{String(index).padStart(2, "0")} / BLOQUE EDITORIAL</span>
      <p className="scribble">{section.content_data?.eyebrow ?? section.nav_label}</p>
      <h2>{section.title}</h2>
      <p>{section.content_data?.description}</p>
    </header>
  );
}

function MediaPreview({
  url,
  fallback,
  alt,
  framed = false,
}: {
  url?: string | null;
  fallback?: string;
  alt: string;
  framed?: boolean;
}) {
  const resolved = resolveMediaUrl(url, fallback);
  if (!resolved) return null;
  const isVideo = /\.(mp4|webm|ogg)(\?|$)/i.test(resolved);
  if (framed) {
    return (
      <div className="project-media-frame">
        {isVideo ? (
          <video src={resolved} controls playsInline preload="metadata" />
        ) : (
          <img src={resolved} alt={alt} loading="lazy" />
        )}
        <span className="project-media-badge">VISTA PREVIA</span>
      </div>
    );
  }
  if (isVideo) {
    return (
      <video
        src={resolved}
        controls
        playsInline
        preload="metadata"
        style={{ width: "100%", maxHeight: 220, objectFit: "cover", marginTop: 12, border: "2px solid var(--ink)" }}
      />
    );
  }
  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      style={{ width: "100%", maxHeight: 200, objectFit: "cover", marginTop: 12, border: "2px solid var(--ink)" }}
    />
  );
}

export default function Blog() {
  const { pageSlug } = useParams<{ pageSlug?: string }>();
  const currentSlug = pageSlug || "main";
  const navigate = useNavigate();

  const [sections, setSections] = useState<PortfolioSection[]>(DEFAULT_PORTFOLIO_SECTIONS);
  const [landings, setLandings] = useState<ManagedLanding[]>(DEFAULT_MANAGED_LANDINGS);
  const [livePosts, setLivePosts] = useState<Post[]>([]);
  const [activeFact, setActiveFact] = useState(0);
  const [toolFilter, setToolFilter] = useState("Todos");
  const [activeTool, setActiveTool] = useState(0);
  const [activeProject, setActiveProject] = useState(0);
  const [activeEvent, setActiveEvent] = useState<number | null>(0);
  const [activeNav, setActiveNav] = useState("top");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [twilight, setTwilight] = useState(
    () => typeof window !== "undefined" && window.localStorage.getItem("ernesto-theme") === "twilight",
  );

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

  // Secure contact form state
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [contactStatus, setContactStatus] = useState("");
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    let mounted = true;
    portfolioService
      .getPublic(currentSlug)
      .then((data) => {
        if (!mounted) return;
        if (Array.isArray(data?.sections) && data.sections.length > 0) {
          setSections(data.sections);
        }
        const metaLandings = data?.theme?.site_meta?.managed_landings;
        if (Array.isArray(metaLandings) && metaLandings.length > 0) {
          setLandings(metaLandings);
        }
      })
      .catch(() => {
        // Fallback to default sections while Render cold-starts
      });

    postsService
      .list()
      .then((posts) => {
        if (mounted && Array.isArray(posts)) setLivePosts(posts);
      })
      .catch(() => undefined);

    if (!sessionStorage.getItem(`viewed_landing_${currentSlug}`)) {
      sessionStorage.setItem(`viewed_landing_${currentSlug}`, "true");
      portfolioService.registerLandingView(currentSlug).catch(() => undefined);
    }

    return () => {
      mounted = false;
    };
  }, [currentSlug]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.08 },
    );
    document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));

    const onScroll = () => {
      const anchors = ["top", "about", "tools", "projects", "events", "journal", "contact"];
      for (const id of [...anchors].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          setActiveNav(id);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [sections, activeProject, activeTool, toolFilter, currentSlug]);

  const handleHeroPointer = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--pointer-x", x.toFixed(3));
    event.currentTarget.style.setProperty("--pointer-y", y.toFixed(3));
  };

  const byKind = useMemo(
    () =>
      Object.fromEntries(
        sections.map((section) => [
          section.section_type === "skills" ? "tools" : section.section_type,
          section,
        ]),
      ),
    [sections],
  );

  const hero = byKind.hero;
  const about = byKind.about;
  const tools = byKind.tools;
  const projects = byKind.projects;
  const events = byKind.events;
  const certifications = byKind.certifications;
  const blog = byKind.blog;
  const contact = byKind.contact;
  const customSections = useMemo(
    () =>
      sections.filter(
        (s) => s.section_type === "custom" && s.section_key !== "top-copy",
      ),
    [sections],
  );

  const toolItems: PortfolioItem[] = tools?.content_data?.items ?? [];
  const categorizedTools = toolItems.map((item, index) => ({
    ...item,
    category:
      item.meta && ["Frontend", "Backend", "Datos & IA"].includes(item.meta)
        ? item.meta
        : index % 3 === 0
          ? "Frontend"
          : index % 3 === 1
            ? "Datos & IA"
            : "Backend",
  }));
  const visibleTools =
    toolFilter === "Todos"
      ? categorizedTools
      : categorizedTools.filter((item) => item.category === toolFilter);
  const selectedTool = categorizedTools[activeTool] ?? categorizedTools[0];
  const projectItems: PortfolioItem[] = projects?.content_data?.items ?? [];
  const eventItems: PortfolioItem[] = events?.content_data?.items ?? [];
  const certificationItems: PortfolioItem[] = certifications?.content_data?.items ?? [];
  const blogItems: PortfolioItem[] = useMemo(() => {
    if (livePosts.length > 0) {
      return livePosts.slice(0, 3).map((post) => ({
        id: String(post.id),
        title: post.title,
        meta: `${post.author || "BITÁCORA DEV"} · ${post.views ?? 0} VISTAS`,
        description: post.excerpt,
        subtitle: `/blog/${post.slug}`,
      }));
    }
    return blog?.content_data?.items ?? [];
  }, [livePosts, blog]);

  const navItems = [
    { id: "top", label: "Inicio", show: true },
    { id: "about", label: "Sobre mí", show: Boolean(about) },
    { id: "tools", label: "Herramientas", show: Boolean(tools) },
    { id: "projects", label: "Proyectos", show: Boolean(projects) },
    { id: "events", label: "Eventos", show: Boolean(events || certifications) },
    { id: "journal", label: "Bitácora", show: Boolean(blog) },
    { id: "contact", label: "Contacto", show: true },
  ].filter((item) => item.show);

  const submitSecureContact = async (event: FormEvent) => {
    event.preventDefault();
    setSendingContact(true);
    setContactStatus("");
    try {
      await portfolioService.submitContact({
        sender_name: senderName,
        sender_email: senderEmail,
        subject: `Contacto desde Portafolio (${currentSlug})`,
        message: contactMsg,
        website: honeypot,
      });
      setSenderName("");
      setSenderEmail("");
      setContactMsg("");
      setContactStatus("✓ Mensaje recibido con seguridad. Te responderé pronto.");
    } catch (reason) {
      setContactStatus(
        reason instanceof Error ? reason.message : "No se pudo enviar el mensaje.",
      );
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <main className="landing story-landing" id="top">
      <SEO
        title="Ernesto Montes | Portafolio de Desarrollador & Bitácora Dev"
        description="Portafolio de ingeniería de software, proyectos con código conectado a GitHub y bitácora técnica desde Chiapas, México."
      />
      <ProgressRail label="01 / PRESENTACIÓN" />

      <header className="landing-topnav" aria-label="Menú de secciones de la landing">
        <a className="topnav-brand" href="#top" onClick={(e) => scrollToId("top", e)}>
          EM<span className="topnav-brand-slash">/</span>
          <span className="topnav-brand-word">PORTAFOLIO</span>
        </a>
        <nav className={mobileMenuOpen ? "is-open" : ""}>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeNav === item.id ? "active" : ""}
              onClick={(e) => {
                scrollToId(item.id, e);
                setMobileMenuOpen(false);
              }}
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/blog"
            className="topnav-mobile-blog"
            onClick={() => setMobileMenuOpen(false)}
          >
            BITÁCORA ↗
          </Link>
        </nav>
        <div className="topnav-actions">
          {landings.length > 1 && (
            <select
              aria-label="Cambiar de landing page"
              className="topnav-page-select"
              value={currentSlug}
              onChange={(e) => {
                const val = e.target.value;
                navigate(val === "main" ? "/" : `/p/${val}`);
              }}
            >
              {landings.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          )}
          <Link to="/blog" className="topnav-pill">
            Bitácora ↗
          </Link>
          <button
            type="button"
            className="theme-icon-btn"
            onClick={toggleTheme}
            aria-label="Cambiar apariencia"
          >
            {twilight ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="topnav-burger"
            aria-label="Abrir menú de secciones"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>

      <section
        className="landing-hero phase-day"
        data-chapter="01 / PRESENTACIÓN"
        onPointerMove={handleHeroPointer}
      >
        <div className="hero-grid" />
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-sun" />
        <div className="hero-building building-a">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="hero-building building-b">
          <i />
          <i />
          <i />
        </div>
        <div className="hero-code">
          {"{ "}crear
          <br />
          &nbsp;aprender
          <br />
          &nbsp;repetir{" }"}
        </div>
        <div className="hero-copy" data-reveal>
          <p className="kicker">
            {hero?.content_data?.eyebrow ?? "ESTUDIANTE DE INGENIERÍA / DESARROLLADOR"}
          </p>
          <h1>
            CONVIRTIENDO
            <br />
            <em>IDEAS</em> EN
            <br />
            <span>SOFTWARE.</span>
          </h1>
          <p>
            {hero?.content_data?.description ??
              "Un portafolio editorial vivo desde Chiapas, México."}
          </p>
          <div className="hero-links">
            <Link to="/blog">
              Leer bitácora <span>↗</span>
            </Link>
            <a href="#projects" onClick={(e) => scrollToId("projects", e)}>
              Ver proyectos <span>↓</span>
            </a>
            <a href="#about" onClick={(e) => scrollToId("about", e)}>
              Conocer al autor <span>→</span>
            </a>
          </div>
        </div>

        <aside
          className="hero-author-frame"
          data-reveal
          aria-label="Retrato del autor Ernesto Montes"
        >
          <div className="author-frame-sun" />
          <div className="author-frame-card">
            <div className="author-photo-box">
              <img
                src={assetPath("2f3c7.png")}
                alt="Retrato de Ernesto Montes"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <span className="author-halftone" aria-hidden="true" />
              <span className="author-badge">CREANDO EN PROCESO</span>
            </div>
            <div className="author-meta">
              <strong>ERNESTO MONTES</strong>
              <small>INGENIERÍA DE SOFTWARE · CHIAPAS, MX</small>
            </div>
          </div>
        </aside>
      </section>

      {about && (
        <section
          className="story-section about-collage phase-day"
          id="about"
          data-chapter="02 / SOBRE MÍ"
        >
          <SectionHeading section={about} index={2} />
          <div className="about-bento">
            <article className="bio-panel" data-reveal>
              <span className="scribble">en construcción constante</span>
              <h3>
                INGENIERO
                <br />
                EN PROCESO.
              </h3>
              <p>{about.content_data?.description}</p>
              <div className="bio-signal">
                <i /> DISPONIBLE PARA COLABORAR · REPOSITORIOS GITHUB & CORREO
              </div>
            </article>

            <article className="author-spotlight-card" data-reveal>
              <div className="author-spotlight-photo">
                <img
                  src={assetPath("2f3c7.png")}
                  alt="Fotografía de Ernesto Montes"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <span className="spotlight-tag">AUTOR / DEV</span>
              </div>
              <div className="author-spotlight-info">
                <div>
                  <small className="mono">PERFIL DEL CREADOR</small>
                  <h4>ERNESTO MONTES</h4>
                  <p>
                    Construyendo software funcional, interfaces con identidad y documentando cada
                    aprendizaje técnico desde Chiapas, México.
                  </p>
                </div>
                <div className="author-social-row">
                  <a
                    href="https://github.com/ErnestoMG01?tab=repositories"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Repositorios GitHub ↗
                  </a>
                  <a href="mailto:mg.ernesto.ids@gmail.com">
                    mg.ernesto.ids@gmail.com ↗
                  </a>
                  <span className="mono">16.7569° N / 93.1292° W</span>
                </div>
              </div>
            </article>

            <div className="fact-stack" data-reveal>
              {(about.content_data?.items ?? []).map((item: PortfolioItem, index: number) => (
                <button
                  type="button"
                  className={activeFact === index ? "active" : ""}
                  onClick={() => setActiveFact(index)}
                  key={item.id ?? item.title}
                >
                  <span>0{index + 1}</span>
                  <div>
                    <small>{item.meta}</small>
                    <b>{item.title}</b>
                    <p>{item.description}</p>
                  </div>
                  <i>{activeFact === index ? "●" : "○"}</i>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {tools && (
        <section
          className="story-section tool-lab phase-day"
          id="tools"
          data-chapter="03 / HERRAMIENTAS"
        >
          <SectionHeading section={tools} index={3} />
          <div className="tool-filters" data-reveal>
            {["Todos", "Frontend", "Backend", "Datos & IA"].map((filter) => (
              <button
                type="button"
                className={toolFilter === filter ? "active" : ""}
                onClick={() => setToolFilter(filter)}
                key={filter}
              >
                {filter}
              </button>
            ))}
          </div>
          <div className="tool-workbench">
            <div className="tool-matrix" data-reveal>
              {visibleTools.map((item) => {
                const originalIndex = categorizedTools.findIndex(
                  (tool) => tool.title === item.title,
                );
                return (
                  <button
                    type="button"
                    className={activeTool === originalIndex ? "active" : ""}
                    onClick={() => setActiveTool(originalIndex)}
                    key={item.id ?? item.title}
                  >
                    <span>{item.category}</span>
                    <b>{item.title}</b>
                    <i>
                      <em style={{ width: `${item.progress ?? 75}%` }} />
                    </i>
                    <small>{item.progress ?? 75}%</small>
                  </button>
                );
              })}
            </div>
            {selectedTool && (
              <article className="tool-detail" data-reveal>
                <span className="mono">HERRAMIENTA SELECCIONADA / 0{activeTool + 1}</span>
                <h3>{selectedTool.title}</h3>
                <p>{selectedTool.description}</p>
                <BlockProgress value={selectedTool.progress ?? 75} label="Dominio práctico" />
                <code>{`const stack = { área: "${selectedTool.category}", herramienta: "${selectedTool.title}" };`}</code>
              </article>
            )}
          </div>
        </section>
      )}

      {projects && (
        <section
          className="story-section project-editorial-section"
          id="projects"
          data-chapter="04 / PROYECTOS"
        >
          <span className="vertical-motto">ARQUITECTURA · CÓDIGO · EXPERIMENTACIÓN</span>
          <SectionHeading section={projects} index={4} />
          <div className="project-selector" data-reveal>
            {projectItems.map((project, index) => (
              <button
                type="button"
                className={activeProject === index ? "active" : ""}
                onClick={() => setActiveProject(index)}
                key={project.id ?? project.title}
              >
                <span>0{index + 1}</span>
                <b>{project.title}</b>
              </button>
            ))}
          </div>
          {projectItems[activeProject] && (
            <div data-reveal>
              <article
                className="project-showcase project-slide-stage"
                key={projectItems[activeProject].id ?? activeProject}
              >
                <div className="project-preview">
                  <div className="preview-bar">
                    <i />
                    <i />
                    <i />
                    <span>
                      BLUEPRINT // 0{activeProject + 1} — {projectItems[activeProject].title}
                    </span>
                  </div>
                  <div className="preview-blueprint-stage">
                    <div className="blueprint-scanline" aria-hidden="true" />
                    <div className="blueprint-schematic" aria-hidden="true">
                      <div className="schematic-node">INPUT // DATA</div>
                      <div className="schematic-wire" />
                      <div className="schematic-node active">
                        CORE // {projectItems[activeProject].title}
                      </div>
                      <div className="schematic-wire" />
                      <div className="schematic-node">OUTPUT // UI</div>
                    </div>
                    <MediaPreview
                      url={projectItems[activeProject].media_url}
                      fallback={TEMP_PROJECT_IMAGES[activeProject % TEMP_PROJECT_IMAGES.length]}
                      alt={projectItems[activeProject].title}
                      framed
                    />
                    <div className="preview-data">
                      <span style={{ "--bar-h": "38%" } as CSSProperties} />
                      <span style={{ "--bar-h": "72%" } as CSSProperties} />
                      <span style={{ "--bar-h": "54%" } as CSSProperties} />
                      <span style={{ "--bar-h": "92%" } as CSSProperties} />
                      <span style={{ "--bar-h": "68%" } as CSSProperties} />
                      <b>{projectItems[activeProject].title.slice(0, 2).toUpperCase()}</b>
                    </div>
                  </div>
                </div>
                <div className="project-narrative">
                  <span className="mono">
                    {projectItems[activeProject].meta ?? "PROYECTO DESTACADO"}
                  </span>
                  <h3>{projectItems[activeProject].title}</h3>
                  <p>{projectItems[activeProject].description}</p>
                  <BlockProgress
                    value={projectItems[activeProject].progress ?? 85}
                    label="Avance de implementación"
                  />
                  <div className="project-links-row">
                    <a
                      href={
                        projectItems[activeProject].subtitle ||
                        "https://github.com/ErnestoMG01?tab=repositories"
                      }
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      Ver repositorio GitHub ↗
                    </a>
                    <a href="#contact" onClick={(e) => scrollToId("contact", e)}>
                      Solicitar demo
                    </a>
                  </div>
                </div>
              </article>
            </div>
          )}
        </section>
      )}

      {(events || certifications) && (
        <section
          className="story-section timeline-zone"
          id="events"
          data-chapter="05 / EVENTOS Y CREDENCIALES"
        >
          <span className="vertical-motto motto-right">APRENDER · COMPARTIR · ITERAR</span>
          {events && <SectionHeading section={events} index={5} />}
          <div className="timeline-layout">
            <div className="event-cards-column" data-reveal>
              <p className="mono section-sublabel">AGENDA Y EVENTOS DESTACADOS</p>
              {eventItems.map((event, index) => {
                const isSelected = activeEvent === index;
                return (
                  <article
                    className={`event-readable-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setActiveEvent(index)}
                    key={event.id ?? event.title}
                  >
                    <div className="event-card-index">
                      <span>0{index + 1}</span>
                      <i />
                    </div>
                    <div className="event-card-body">
                      <small className="mono">{event.meta ?? "COMUNIDAD / TECNOLOGÍA"}</small>
                      <h3>{event.title}</h3>
                      <p>
                        {event.description ??
                          "Encuentro técnico para compartir experimentos, arquitectura y aprendizajes de desarrollo."}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="credential-readable-list" data-reveal>
              <p className="mono section-sublabel">CERTIFICACIONES Y CREDENCIALES VERIFICADAS</p>
              {certificationItems.map((item, index) => (
                <article className="credential-readable-card" key={item.id ?? item.title}>
                  <span className="credential-seal">
                    EM<small>✓</small>
                  </span>
                  <div className="credential-card-copy">
                    <small className="mono">{item.meta ?? "CREDENCIAL VERIFICADA"}</small>
                    <h3>{item.title}</h3>
                    <p>
                      {item.description ??
                        "Formación técnica aplicada en proyectos reales de ingeniería de software."}
                    </p>
                  </div>
                  <b>0{index + 1}</b>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {customSections.map((customSec, idx) => (
        <section
          className="story-section project-editorial-section"
          id={customSec.section_key}
          data-chapter={`0${idx + 6} / ${customSec.title}`}
          key={customSec.id}
        >
          <SectionHeading section={customSec} index={idx + 6} />
          <div className="editorial-grid">
            {(customSec.content_data?.items ?? []).map(
              (item: PortfolioItem, itemIndex: number) => (
                <article className="editorial-card" key={item.id ?? `${item.title}-${itemIndex}`}>
                  <span className="card-no">0{itemIndex + 1}</span>
                  <p className="mono">{item.meta ?? item.subtitle}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <MediaPreview
                    url={item.media_url}
                    fallback={TEMP_BLOG_THUMBNAILS[itemIndex % TEMP_BLOG_THUMBNAILS.length]}
                    alt={item.title}
                  />
                  <BlockProgress value={item.progress ?? 75} />
                </article>
              ),
            )}
          </div>
        </section>
      ))}

      {blog && (
        <section
          className="story-section editorial-journal-section"
          id="journal"
          data-chapter="06 / BITÁCORA DEV"
        >
          <div className="journal-stage-grid">
            <div className="journal-copy-col" data-reveal>
              <span className="mono">06 / BITÁCORA DEV · LABORATORIO ABIERTO</span>
              <p className="scribble">notas de ingeniería en público</p>
              <h2>{blog.title}</h2>
              <p className="journal-lead">
                {blog.content_data?.description ??
                  "Artículos técnicos, decisiones de arquitectura y experimentos documentados paso a paso."}
              </p>
              <div className="journal-notes-list">
                {blogItems.slice(0, 3).map((item, index) => (
                  <article className="journal-note-item" key={item.id ?? item.title}>
                    <img
                      className="journal-note-thumb"
                      src={resolveMediaUrl(item.media_url, TEMP_BLOG_THUMBNAILS[index % TEMP_BLOG_THUMBNAILS.length]) ?? TEMP_BLOG_THUMBNAILS[0]}
                      alt={item.title}
                      loading="lazy"
                    />
                    <div>
                      <small>0{index + 1} · {item.meta ?? "ARTÍCULO TÉCNICO"}</small>
                      <b>{item.title}</b>
                      {item.description && <p>{item.description}</p>}
                    </div>
                  </article>
                ))}
              </div>
              <Link className="journal-cta-btn" to="/blog">
                Explorar la bitácora completa ↗
              </Link>
            </div>

            <div className="journal-architecture-board" data-reveal aria-hidden="true">
              <div className="arch-board-header">
                <span className="arch-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="mono">BITACORA_ENGINE // PIPELINE EDITORIAL</span>
                <span className="arch-status">● ONLINE</span>
              </div>

              <div className="arch-pipeline">
                <div className="arch-node">
                  <small>FASE 01</small>
                  <strong>INVESTIGACIÓN</strong>
                  <span>Contratos API & Datos</span>
                </div>
                <div className="arch-connector" />
                <div className="arch-node is-accent">
                  <small>FASE 02</small>
                  <strong>ARQUITECTURA</strong>
                  <span>Diseño & Componentes</span>
                </div>
                <div className="arch-connector" />
                <div className="arch-node">
                  <small>FASE 03</small>
                  <strong>PUBLICACIÓN</strong>
                  <span>Bitácora & Repositorio</span>
                </div>
              </div>

              <div className="arch-terminal-card">
                <div className="arch-terminal-head">
                  <span className="mono">git log --oneline --graph</span>
                  <span className="mono">MAIN · 2026</span>
                </div>
                <pre className="arch-terminal-code">
                  <code>
                    {`* feat(cms): multi-landing, plantillas y métricas por post\n* feat(blog): carrusel de capítulos + fotos y videos\n* fix(ui): diseño editorial unificado y eventos legibles`}
                  </code>
                </pre>
              </div>

              <div className="arch-stamps-row">
                <div className="arch-stamp-chip">
                  <small>EDICIÓN</small>
                  <b>N.º 01 / 2026</b>
                </div>
                <div className="arch-stamp-chip">
                  <small>FORMATO</small>
                  <b>CÓDIGO + ENSAYO</b>
                </div>
                <div className="arch-stamp-chip">
                  <small>ORIGEN</small>
                  <b>CHIAPAS, MX</b>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="landing-footer" id="contact" data-chapter="07 / CONTACTO">
        <div className="footer-contact-grid" data-reveal>
          <div className="footer-main-wrap">
            <p className="scribble">{contact?.content_data?.eyebrow ?? "¿construimos algo?"}</p>
            <h2>
              HOLA,
              <br />
              MUNDO.
            </h2>
            <p>
              {contact?.content_data?.description ??
                "Disponible para proyectos, prácticas profesionales y colaboraciones técnicas."}
            </p>
            <div className="footer-contact-links">
              <a href="mailto:mg.ernesto.ids@gmail.com">mg.ernesto.ids@gmail.com ↗</a>
              <a
                href="https://github.com/ErnestoMG01?tab=repositories"
                target="_blank"
                rel="noreferrer noopener"
              >
                Repositorios GitHub ↗
              </a>
              <a
                href="https://github.com/ErnestoMG01/Blog-Dev"
                target="_blank"
                rel="noreferrer noopener"
              >
                Código del proyecto ↗
              </a>
            </div>
          </div>

          <form className="secure-contact-card" onSubmit={submitSecureContact}>
            <span className="mono">CANAL SEGURO // PROTECCIÓN ANTI-SPAM ACTIVA</span>
            <h3>ENVIAR CORREO AL AUTOR</h3>
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              style={{ display: "none" }}
            />
            <label>
              <span>Tu nombre</span>
              <input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Nombre o empresa"
                required
              />
            </label>
            <label>
              <span>Tu correo</span>
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="correo@dominio.com"
                required
              />
            </label>
            <label>
              <span>Mensaje</span>
              <textarea
                rows={3}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="Cuéntame sobre el proyecto o vacante…"
                required
              />
            </label>
            {contactStatus && <p className="contact-feedback">{contactStatus}</p>}
            <button type="submit" disabled={sendingContact}>
              {sendingContact ? "ENVIANDO DE FORMA SEGURA…" : "ENVIAR MENSAJE SEGURO →"}
            </button>
          </form>
        </div>

        <div className="copyright-bar">
          <strong>© 2026 Ernesto Montes — Todos los derechos reservados.</strong>
          <span>
            Portafolio de Desarrollador & Bitácora Dev · Hecho en Chiapas, México · Diseño y código
            protegidos por derechos de autor.
          </span>
        </div>
      </footer>
    </main>
  );
}
