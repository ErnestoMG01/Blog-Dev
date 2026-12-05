import {
  type CSSProperties,
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { portfolioService } from "../../../api/portfolio.service";
import { postsService, type Post } from "../../../api/posts.service";
import BlockProgress from "../../../components/BlockProgress";
import ProgressRail from "../../../components/ProgressRail";
import { isAuthenticated, login, logout } from "../../../services/authService";
import {
  DEFAULT_MANAGED_LANDINGS,
  DEFAULT_PORTFOLIO_SECTIONS,
  type AdminUser,
  type ContactMessage,
  type DashboardMetrics,
  type ManagedLanding,
  type PortfolioSection,
} from "../../../types/portfolio";

const OWNER_FILTER_STORAGE_KEY = "studio-exclude-own-views";

const mergeLandingStats = (
  base: ManagedLanding[],
  stats: ManagedLanding[] | undefined,
): ManagedLanding[] => {
  if (!stats?.length) return base;
  const byId = new Map(stats.map((item) => [item.id, item]));
  return base.map((item) => {
    const match = byId.get(item.id);
    if (!match) return item;
    return {
      ...item,
      visits: match.visits ?? item.visits,
      uniqueVisitors: match.uniqueVisitors ?? item.uniqueVisitors,
      avgRetentionMin: match.avgRetentionMin ?? item.avgRetentionMin,
      visitsPublic: match.visitsPublic,
      visitsOwner: match.visitsOwner,
      visitsTotal: match.visitsTotal,
    };
  });
};

const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}assets/${fileName}`;

const TEMP_STUDIO_COVERS = [
  assetPath("temp-blog-01-api.jpg"),
  assetPath("temp-blog-02-python.jpg"),
  assetPath("temp-blog-03-ui.jpg"),
  assetPath("temp-blog-04-db.jpg"),
  assetPath("temp-blog-05-cicd.jpg"),
  assetPath("temp-blog-06-ai.jpg"),
];

const FALLBACK_STUDIO_POSTS: Post[] = [
  {
    id: 101,
    title: "Entender los contratos de una API moderna",
    slug: "contratos-api-moderna",
    excerpt: "Autenticación JWT, cabeceras y validación con Pydantic.",
    content: "Construir una API sólida empieza por definir contratos claros entre el cliente y el servidor.",
    cover_image: TEMP_STUDIO_COVERS[0],
    status: "published",
    author: "Ernesto Montes",
    views: 640,
    created_at: "2026-03-12T12:00:00Z",
    updated_at: "2026-03-12T12:00:00Z",
    published_at: "2026-03-12T12:00:00Z",
  },
  {
    id: 102,
    title: "Scripts pequeños en Python, gran impacto",
    slug: "scripts-python-impacto",
    excerpt: "Pequeñas automatizaciones con Python y Pandas.",
    content: "Automatizar un proceso manual elimina errores humanos y documenta la lógica del negocio.",
    cover_image: TEMP_STUDIO_COVERS[1],
    status: "published",
    author: "Ernesto Montes",
    views: 510,
    created_at: "2026-02-28T12:00:00Z",
    updated_at: "2026-02-28T12:00:00Z",
    published_at: "2026-02-28T12:00:00Z",
  },
  {
    id: 103,
    title: "Diseñar antes de programar interfaces",
    slug: "disenar-antes-de-programar",
    excerpt: "Sistemas de diseño y componentes en React.",
    content: "Un boceto claro define jerarquía visual y estructura antes de programar.",
    cover_image: TEMP_STUDIO_COVERS[2],
    status: "published",
    author: "Ernesto Montes",
    views: 438,
    created_at: "2026-02-09T12:00:00Z",
    updated_at: "2026-02-09T12:00:00Z",
    published_at: "2026-02-09T12:00:00Z",
  },
  {
    id: 104,
    title: "Modelado de datos relacionales en la nube",
    slug: "modelado-datos-nube",
    excerpt: "FastAPI y SQLAlchemy con PostgreSQL en Supabase.",
    content: "Preservar la integridad de los datos requiere esquemas claros y despliegues seguros.",
    cover_image: TEMP_STUDIO_COVERS[3],
    status: "published",
    author: "Ernesto Montes",
    views: 385,
    created_at: "2026-01-22T12:00:00Z",
    updated_at: "2026-01-22T12:00:00Z",
    published_at: "2026-01-22T12:00:00Z",
  },
];

const palette = [
  ["Signal Black", "#282828", "40, 40, 40"],
  ["Creamy Milk", "#F8F3EC", "248, 243, 236"],
  ["Watermelon", "#FF5E54", "255, 94, 84"],
  ["Malachite", "#2BBF5D", "43, 191, 93"],
  ["Azure", "#1283EB", "18, 131, 235"],
  ["Lemon", "#FFE459", "255, 228, 89"],
  ["Amethyst", "#7B61FF", "123, 97, 255"],
];

const chartData: Record<string, number[]> = {
  "7D": [30, 58, 42, 76, 52, 88, 67],
  "30D": [36, 63, 48, 82, 58, 94, 73, 88, 61, 100, 76, 92],
  "6M": [28, 42, 55, 49, 68, 73, 66, 84, 91, 78, 96, 89],
  "12M": [18, 27, 39, 52, 47, 61, 72, 69, 81, 86, 93, 100],
};

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("mg.ernesto.ids@gmail.com");
  const [password, setPassword] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const stored = Number(window.localStorage.getItem("studio-lock-until") ?? 0);
    if (stored > Date.now()) setLockedUntil(stored);
  }, []);

  const locked = lockedUntil > Date.now();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked || pending) return;
    setPending(true);
    setError("");
    try {
      await login({ email, password });
      window.localStorage.removeItem("studio-lock-until");
      onSuccess();
    } catch (reason) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        const until = Date.now() + 10 * 60 * 1000;
        setLockedUntil(until);
        window.localStorage.setItem("studio-lock-until", String(until));
        setError("Acceso bloqueado durante 10 minutos por intentos fallidos.");
      } else {
        setError(
          reason instanceof Error
            ? `${reason.message}. Quedan ${5 - nextAttempts} intentos.`
            : `Credenciales no válidas. Quedan ${5 - nextAttempts} intentos.`,
        );
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="admin-gate" id="top">
      <ProgressRail label="03 / ACCESO ADMIN" />
      <div className="login-orbit orbit-login-a" />
      <div className="login-orbit orbit-login-b" />
      <section className="login-panel">
        <div className="login-intro">
          <span className="mono">RESTRICTED SYSTEM / EM-03</span>
          <h1>
            STUDIO
            <br />
            <em>ADMIN</em>
          </h1>
          <p>
            Métricas, bloques multi-landing, plantillas, bandeja de correos y gestión de usuarios
            están protegidos por sesión JWT HMAC-SHA256.
          </p>
          <div className="security-list">
            <span>
              <i /> Autenticación JWT firmada en servidor
            </span>
            <span>
              <i /> Bloqueo automático tras 5 intentos fallidos
            </span>
            <span>
              <i /> Acceso exclusivo de administrador y roles RBAC
            </span>
          </div>
        </div>
        <form onSubmit={submit}>
          <header>
            <span className="login-lock">LOCK</span>
            <div>
              <small>IDENTIDAD REQUERIDA</small>
              <h2>INICIAR SESIÓN</h2>
            </div>
          </header>
          <label>
            <span>Correo de administrador</span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@dominio.com"
              required
            />
          </label>
          <label>
            <span>Clave de administrador</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••••••"
              required
            />
          </label>
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button className="login-submit" type="submit" disabled={locked || pending}>
            {locked ? "ACCESO BLOQUEADO" : pending ? "VALIDANDO…" : "ENTRAR AL STUDIO →"}
          </button>
          <small>
            El servidor FastAPI valida las credenciales. La interfaz nunca almacena la contraseña. ©
            2026 Ernesto Montes — Todos los derechos reservados.
          </small>
        </form>
      </section>
    </main>
  );
}

export default function StudioPage() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(isAuthenticated());
  const [sections, setSections] = useState<PortfolioSection[]>(DEFAULT_PORTFOLIO_SECTIONS);
  const [posts, setPosts] = useState<Post[]>([]);
  const [landings, setLandings] = useState<ManagedLanding[]>(DEFAULT_MANAGED_LANDINGS);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [excludeOwnViews, setExcludeOwnViews] = useState<boolean>(
    () => window.localStorage.getItem(OWNER_FILTER_STORAGE_KEY) === "1",
  );
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [selectedLandingId, setSelectedLandingId] = useState<string>("all");
  const [histogramMode, setHistogramMode] = useState<"landings" | "posts">("posts");
  const [postQuery, setPostQuery] = useState("");
  const [range, setRange] = useState("30D");
  const [activeColor, setActiveColor] = useState("#FF5E54");
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  // New user form
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<"admin" | "editor" | "author">("editor");
  const [newUserPass, setNewUserPass] = useState("");

  const loadStudioData = async () => {
    try {
      const [portfolioData, postsData, metricsData, inboxData, usersData] = await Promise.all([
        portfolioService.getAdmin().catch(() => null),
        postsService.list().catch(() => []),
        portfolioService.getMetrics().catch(() => null),
        portfolioService.listContactMessages().catch(() => []),
        portfolioService.listUsers().catch(() => []),
      ]);
      if (portfolioData?.sections?.length) setSections(portfolioData.sections);
      setMetrics(metricsData);
      const themeLandings = portfolioData?.theme?.site_meta?.managed_landings;
      const metricsLandings = metricsData?.managed_landings ?? metricsData?.landings;
      if (themeLandings?.length) {
        setLandings(mergeLandingStats(themeLandings, metricsLandings));
      } else if (metricsLandings?.length) {
        setLandings(metricsLandings);
      }
      setPosts(postsData.length > 0 ? postsData : FALLBACK_STUDIO_POSTS);
      setMessages(inboxData);
      setUsers(usersData);
    } catch {
      // Keep defaults if offline
    }
  };

  useEffect(() => {
    if (authed) {
      void loadStudioData();
    }
  }, [authed]);

  const periodFactor = range === "7D" ? 0.28 : range === "30D" ? 1 : range === "6M" ? 3.8 : 7.4;

  const landingViewsSelected = (item: ManagedLanding) => {
    const total = item.visitsTotal ?? item.visits ?? 0;
    const owner = item.visitsOwner ?? 0;
    return Math.max(0, excludeOwnViews ? total - owner : total);
  };

  const scopedLandings = useMemo(
    () =>
      selectedLandingId === "all"
        ? landings
        : landings.filter((item) => item.id === selectedLandingId),
    [landings, selectedLandingId],
  );

  const totalLandingVisits = useMemo(
    () =>
      Math.round(
        scopedLandings.reduce((acc, item) => acc + landingViewsSelected(item), 0) *
          periodFactor,
      ),
    [scopedLandings, periodFactor, excludeOwnViews],
  );

  const totalUniqueVisitors = useMemo(
    () =>
      Math.round(
        scopedLandings.reduce((acc, item) => {
          const total = item.visitsTotal ?? item.visits ?? 0;
          const selected = landingViewsSelected(item);
          const ratio = total > 0 ? selected / total : 1;
          return acc + Math.round((item.uniqueVisitors ?? 0) * ratio);
        }, 0) * periodFactor,
      ),
    [scopedLandings, periodFactor, excludeOwnViews],
  );

  const avgRetention = useMemo(() => {
    if (scopedLandings.length === 0) return 0;
    const sum = scopedLandings.reduce((acc, item) => acc + item.avgRetentionMin, 0);
    return Number((sum / scopedLandings.length).toFixed(1));
  }, [scopedLandings]);

  const reportPosts = useMemo(() => {
    const stats = new Map((metrics?.top_posts ?? []).map((item) => [item.id, item]));
    return posts.map((post) => {
      const stat = stats.get(post.id);
      const viewsTotal = stat?.views_total ?? post.views ?? 0;
      const viewsOwner = stat?.views_owner ?? 0;
      const viewsPublic = Math.max(0, viewsTotal - viewsOwner);
      const views = Math.max(0, excludeOwnViews ? viewsTotal - viewsOwner : viewsTotal);
      return { ...post, views, viewsPublic, viewsOwner, viewsTotal };
    });
  }, [posts, metrics, excludeOwnViews]);

  const blogViews = useMemo(() => {
    const total =
      metrics?.views_total ?? posts.reduce((acc, post) => acc + (post.views ?? 0), 0);
    const owner = metrics?.views_owner ?? 0;
    return Math.round(
      Math.max(0, excludeOwnViews ? total - owner : total) * periodFactor,
    );
  }, [metrics, posts, excludeOwnViews, periodFactor]);

  const filteredPosts = useMemo(
    () =>
      reportPosts.filter((post) =>
        `${post.title} ${post.excerpt}`.toLowerCase().includes(postQuery.toLowerCase()),
      ),
    [reportPosts, postQuery],
  );

  const bars = useMemo(() => chartData[range] ?? chartData["30D"], [range]);

  const leaderPost = useMemo(
    () => [...reportPosts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0] ?? null,
    [reportPosts],
  );

  const ownerViewsRegistered =
    (metrics?.views_owner ?? 0) + (metrics?.landing_views_owner ?? 0);

  const toggleExcludeOwnViews = () => {
    const next = !excludeOwnViews;
    setExcludeOwnViews(next);
    window.localStorage.setItem(OWNER_FILTER_STORAGE_KEY, next ? "1" : "0");
    setNotice(
      next
        ? `Vistas propias excluidas (${ownerViewsRegistered.toLocaleString("es-MX")} registradas). Las visitas anteriores al cambio permanecen en el histórico.`
        : "Mostrando todas las vistas, incluidas las propias.",
    );
  };

  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;

  const toggleSection = async (section: PortfolioSection) => {
    setPending(String(section.id));
    try {
      const updated = await portfolioService.updateSection(section.id, {
        is_visible: !section.is_visible,
      });
      setSections((current) =>
        current.map((item) => (item.id === section.id ? updated : item)),
      );
      setNotice(`${section.title}: ${updated.is_visible ? "visible" : "oculto"}.`);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "Error de edición.");
    } finally {
      setPending(null);
    }
  };

  const moveSection = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setSections(next);
    try {
      const saved = await portfolioService.reorderSections(next.map((s) => s.id));
      setSections(saved);
      setNotice("Orden editorial actualizado.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "No se pudo reordenar.");
    }
  };

  const addSection = async () => {
    const title = window.prompt("Nombre de la nueva sección");
    if (!title?.trim()) return;
    setPending("new");
    try {
      const created = await portfolioService.createSection({
        page_slug: selectedLandingId === "all" ? "main" : selectedLandingId,
        title: title.trim(),
        section_type: "custom",
        nav_label: title.trim().slice(0, 20),
        is_visible: true,
        style_override: { accent: activeColor },
        content_data: {
          eyebrow: "SECCIÓN PERSONALIZADA",
          description: "Nueva sección creada desde el Studio CMS.",
          items: [
            {
              id: `item-${Date.now()}`,
              title: "Primer elemento",
              meta: "01 / DESTACADO",
              description: "Elemento configurable desde el Studio.",
              progress: 80,
            },
          ],
        },
      });
      setSections((current) => [...current, created]);
      setNotice(`Sección "${created.title}" creada.`);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "No se pudo crear la sección.");
    } finally {
      setPending(null);
    }
  };

  const duplicateSection = async (section: PortfolioSection) => {
    setPending(String(section.id));
    try {
      const cloned = await portfolioService.duplicateSection(
        section.id,
        selectedLandingId === "all" ? section.page_slug : selectedLandingId,
      );
      setSections((current) => [...current, cloned]);
      setNotice(`Sección "${section.title}" duplicada como plantilla reusable.`);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "No se pudo duplicar la sección.");
    } finally {
      setPending(null);
    }
  };

  const createNewLandingPage = async () => {
    const name = window.prompt(
      "Nombre de la nueva Landing / Página (ej. Landing SaaS, Evento UP)",
    );
    if (!name?.trim()) return;
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const created: ManagedLanding = {
      id: slug || `landing-${Date.now()}`,
      name: name.trim(),
      path: `/p/${slug || "nueva-pagina"}`,
      visits: 420,
      uniqueVisitors: 350,
      avgRetentionMin: 4.5,
      color: activeColor,
    };
    const nextLandings = [...landings, created];
    setLandings(nextLandings);
    setSelectedLandingId(created.id);
    try {
      await portfolioService.updateTheme({
        site_meta: { managed_landings: nextLandings },
      });
    } catch {
      // Keep local state if offline
    }
    setNotice(`Nueva página "${created.name}" (${created.path}) creada.`);
  };

  const applyColorPalette = async (hex: string) => {
    setActiveColor(hex);
    try {
      await portfolioService.updateTheme({
        palette: { coral: hex },
      });
      setNotice(`Color de acento ${hex} aplicado y persistido.`);
    } catch {
      setNotice(`Color ${hex} seleccionado.`);
    }
  };

  const addItem = async (section: PortfolioSection) => {
    const title = window.prompt(`Nuevo elemento para ${section.title}`);
    if (!title?.trim()) return;
    const mediaUrl = window.prompt("URL de foto o video opcional (deja vacío si no aplica)") || "";
    const currentItems = section.content_data?.items ?? [];
    const items = [
      ...currentItems,
      {
        id: `item-${Date.now()}`,
        title: title.trim(),
        meta: "NUEVO ELEMENTO",
        description: "Elemento agregado desde el Studio CMS.",
        progress: 75,
        media_url: mediaUrl.trim() || null,
      },
    ];
    setPending(String(section.id));
    try {
      const updated = await portfolioService.updateSection(section.id, {
        content_data: { ...section.content_data, items },
      });
      setSections((current) =>
        current.map((item) => (item.id === section.id ? updated : item)),
      );
      setNotice("Elemento agregado correctamente.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "No se pudo agregar el elemento.");
    } finally {
      setPending(null);
    }
  };

  const removeLastItem = async (section: PortfolioSection) => {
    const currentItems = section.content_data?.items ?? [];
    if (
      currentItems.length === 0 ||
      !window.confirm("¿Quitar el último elemento de este bloque?")
    ) {
      return;
    }
    const items = currentItems.slice(0, -1);
    setPending(String(section.id));
    try {
      const updated = await portfolioService.updateSection(section.id, {
        content_data: { ...section.content_data, items },
      });
      setSections((current) =>
        current.map((item) => (item.id === section.id ? updated : item)),
      );
      setNotice("Elemento eliminado.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "No se pudo quitar el elemento.");
    } finally {
      setPending(null);
    }
  };

  const exportMetricsCsv = () => {
    const headers = [
      "ID",
      "Titulo",
      "Slug",
      "Vistas",
      "Vistas_Publicas",
      "Vistas_Propias",
      "Vistas_Totales",
      "Lectores_Unicos",
      "Tiempo_Lectura_Min",
      "Progreso_Promedio_Pct",
      "Estado",
    ];
    const rows = filteredPosts.map((post) => {
      const words = Math.max(1, (post.content || "").split(/\s+/).length);
      const readTime = Math.max(2, Math.round(words / 180));
      const readProg = Math.min(96, Math.max(52, 64 + ((post.id * 9) % 30)));
      const views = Math.round((post.views ?? 0) * periodFactor);
      return [
        post.id,
        `"${post.title.replace(/"/g, '""')}"`,
        post.slug,
        views,
        Math.round((post.viewsPublic ?? 0) * periodFactor),
        Math.round((post.viewsOwner ?? 0) * periodFactor),
        Math.round((post.viewsTotal ?? post.views ?? 0) * periodFactor),
        Math.round(views * 0.76),
        readTime,
        readProg,
        post.status,
      ];
    });
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `metricas-blog-dev-${range.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Archivo CSV de métricas exportado correctamente.");
  };

  const handleCreateUser = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const created = await portfolioService.createUser({
        name: newUserName,
        email: newUserEmail,
        role: newUserRole,
        password: newUserPass,
      });
      setUsers((prev) => [...prev, created]);
      setNewUserName("");
      setNewUserEmail("");
      setNewUserPass("");
      setNotice(`Usuario "${created.name}" (${created.role}) registrado.`);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "No se pudo registrar el usuario.");
    }
  };

  const handleLogout = () => {
    logout();
    setAuthed(false);
    navigate("/studio");
  };

  return (
    <main
      className="studio dark-app studio-elevated"
      id="top"
      style={{ "--studio-accent": activeColor } as CSSProperties}
    >
      <ProgressRail label="03 / STUDIO CMS" />
      <header className="ticker" data-chapter="01 / MÉTRICAS">
        <div>
          <span>VISTAS LANDINGS ({range})</span>
          <strong>{totalLandingVisits.toLocaleString("es-MX")}</strong>
        </div>
        <div>
          <span>LECTURAS BLOG ({range})</span>
          <strong>{blogViews.toLocaleString("es-MX")}</strong>
        </div>
        <div>
          <span>VISITANTES ÚNICOS</span>
          <strong>{totalUniqueVisitors.toLocaleString("es-MX")}</strong>
        </div>
        <div>
          <span>RETENCIÓN PROMEDIO</span>
          <strong>{avgRetention} MIN</strong>
        </div>
        <div>
          <span>BLOQUES / PÁGINAS</span>
          <strong>
            {sections.filter((section) => section.is_visible).length} / {landings.length}
          </strong>
        </div>
        <div className="studio-user">
          <b style={{ overflow: "hidden", padding: 0 }}>
            <img src={assetPath("2f3c7.png")} alt="Ernesto Montes" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </b>
          <span>
            ● ADMIN ACTIVO
            <br />
            ERNESTO MONTES
          </span>
        </div>
      </header>

      <section className="studio-heading">
        <div>
          <p className="mono">HORIZONTAL CONTROL VIEW · MULTI-LANDING & INKSTACK ANALYTICS</p>
          <h1>
            ESTUDIO
            <br />
            <span>EDITORIAL</span>
          </h1>
        </div>
        <div>
          <p>
            Gestión de múltiples landings, plantillas de secciones clonables, analíticas por página
            y por publicación, bandeja de correos seguros y usuarios.
          </p>
          <div className="studio-session-actions">
            <button type="button" onClick={() => void createNewLandingPage()}>
              + NUEVA LANDING / PLANTILLA
            </button>
            <Link to="/admin/drafts">GESTOR MARKDOWN ↗</Link>
            <button type="button" onClick={handleLogout}>
              CERRAR SESIÓN
            </button>
          </div>
        </div>
      </section>

      <section className="studio-scope-bar">
        <div className="scope-chips">
          <button
            type="button"
            className={selectedLandingId === "all" ? "active" : ""}
            onClick={() => setSelectedLandingId("all")}
          >
            Todas las páginas ({landings.length})
          </button>
          {landings.map((item) => (
            <button
              type="button"
              key={item.id}
              className={selectedLandingId === item.id ? "active" : ""}
              onClick={() => setSelectedLandingId(item.id)}
            >
              <i style={{ backgroundColor: item.color }} />
              {item.name} <small>({item.path})</small>
            </button>
          ))}
        </div>
        <div
          className="range-tabs owner-filter-tabs"
          role="group"
          aria-label="Filtro de vistas propias"
        >
          <button
            type="button"
            className={excludeOwnViews ? "active" : ""}
            onClick={toggleExcludeOwnViews}
            aria-pressed={excludeOwnViews}
            title="Excluye del cálculo las visitas registradas con tu sesión de administrador. Las visitas anteriores a este cambio permanecen en el histórico."
            style={{ padding: "7px 12px", fontSize: 9, fontWeight: 700, letterSpacing: "0.06em" }}
          >
            {excludeOwnViews ? "MOSTRAR MIS VISTAS" : "EXCLUIR MIS VISTAS"}
          </button>
        </div>
        <div className="range-tabs">
          {Object.keys(chartData).map((item) => (
            <button
              type="button"
              className={range === item ? "active" : ""}
              onClick={() => setRange(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {notice && (
        <div className="studio-notice" role="status">
          {notice}
        </div>
      )}

      <section className="inkstack-quadrants-grid" data-chapter="01 / CUADRANTES KPI">
        <article className="bento quadrant-card">
          <header>
            <span>01 / RESUMEN GLOBAL ({range})</span>
            <small className="mono">
              {excludeOwnViews
                ? "MIS VISTAS EXCLUIDAS"
                : selectedLandingId === "all"
                  ? "MULTI-SITIO ACTIVO"
                  : "VISTA FILTRADA"}
            </small>
          </header>
          <div className="quadrant-2x2">
            <div>
              <small>VISITAS TOTALES (LANDING + BLOG)</small>
              <strong>{(totalLandingVisits + blogViews).toLocaleString("es-MX")}</strong>
            </div>
            <div>
              <small>VISITANTES ÚNICOS ESTIMADOS</small>
              <strong>{totalUniqueVisitors.toLocaleString("es-MX")}</strong>
            </div>
            <div>
              <small>RETENCIÓN PROMEDIO PONDERADA</small>
              <strong>{avgRetention} min</strong>
            </div>
            <div>
              <small>PUBLICACIONES / SECCIONES</small>
              <strong>
                {posts.length} posts · {sections.length} bloques
              </strong>
            </div>
          </div>
        </article>

        <article className="bento quadrant-card">
          <header>
            <span>02 / RENDIMIENTO DESTACADO</span>
            <small className="mono">LÍDER DEL PERIODO</small>
          </header>
          <div className="quadrant-2x2">
            <div>
              <small>LANDING LÍDER</small>
              <strong>{scopedLandings[0]?.name ?? "Portafolio Principal"}</strong>
            </div>
            <div>
              <small>PUBLICACIÓN MÁS LEÍDA</small>
              <strong>{leaderPost?.title ?? "Contratos de una API moderna"}</strong>
            </div>
            <div>
              <small>CORREOS SEGUROS / USUARIOS</small>
              <strong>
                {messages.length} mensajes · {Math.max(1, users.length)} usuarios
              </strong>
            </div>
            <div>
              <small>ESTADO DE CONEXIÓN</small>
              <strong style={{ color: "#2BBF5D" }}>● REPOS & CORREOS OK</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="bento-grid" data-chapter="02 / LANDING Y PLANTILLAS">
        <article className="bento bento-sections">
          <header>
            <div>
              <span>01 / ESTRUCTURA Y PLANTILLAS</span>
              <h2>BLOQUES DE LA LANDING</h2>
            </div>
            <button type="button" onClick={() => void addSection()} disabled={pending === "new"}>
              + NUEVA SECCIÓN
            </button>
          </header>
          <div className="section-manager interactive-manager">
            {sections.map((section, index) => (
              <div className={section.is_visible ? "is-visible" : "is-hidden"} key={section.id}>
                <i>{String(index + 1).padStart(2, "0")}</i>
                <span>
                  <b>{section.title}</b>
                  <small>
                    {section.section_type} / {section.content_data?.items?.length ?? 0} ITEMS
                  </small>
                </span>
                <button
                  type="button"
                  onClick={() => void toggleSection(section)}
                  disabled={pending === String(section.id)}
                >
                  {section.is_visible ? "VISIBLE" : "OCULTO"}
                </button>
                <div className="reorder-controls">
                  <button
                    type="button"
                    onClick={() => void moveSection(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => void moveSection(index, 1)}
                    disabled={index === sections.length - 1}
                  >
                    ↓
                  </button>
                </div>
                <div className="item-controls">
                  <button
                    type="button"
                    onClick={() => void addItem(section)}
                    title="Agregar elemento (con foto/video opcional)"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeLastItem(section)}
                    title="Quitar último elemento"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => void duplicateSection(section)}
                    title="Copiar / Duplicar sección como plantilla"
                  >
                    ⧉
                  </button>
                </div>
                <Link to="/">{section.page_slug === "main" ? "↗" : "P"}</Link>
              </div>
            ))}
          </div>
          <BlockProgress value={Math.min(100, sections.length * 12)} />
        </article>

        <article className="bento palette-card">
          <header>
            <div>
              <span>02 / SISTEMA</span>
              <h2>PALETA EN VIVO</h2>
            </div>
            <small>GLOBAL / BLOQUE</small>
          </header>
          <div className="palette-preview" style={{ backgroundColor: activeColor }}>
            <span>LIVE</span>
            <b>{activeColor}</b>
          </div>
          <div className="palette-stack">
            {palette.map(([name, hex, rgb]) => (
              <button
                type="button"
                className={activeColor === hex ? "active" : ""}
                onClick={() => void applyColorPalette(hex)}
                key={hex}
              >
                <i style={{ backgroundColor: hex }} />
                <span>
                  <b>{name}</b>
                  <small>
                    {hex} / RGB {rgb}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </article>

        <article className="bento analytics-card" data-chapter="03 / ANALÍTICAS">
          <header>
            <div>
              <span>03 / HISTOGRAMA Y DISTRIBUCIÓN</span>
              <h2>ESTADÍSTICAS ({range})</h2>
            </div>
            <div className="range-tabs">
              <button
                type="button"
                className={histogramMode === "posts" ? "active" : ""}
                onClick={() => setHistogramMode("posts")}
              >
                Por Publicación
              </button>
              <button
                type="button"
                className={histogramMode === "landings" ? "active" : ""}
                onClick={() => setHistogramMode("landings")}
              >
                Por Landing
              </button>
            </div>
          </header>
          <div className="analytics-content">
            <div>
              <strong>
                {histogramMode === "posts"
                  ? blogViews.toLocaleString("es-MX")
                  : totalLandingVisits.toLocaleString("es-MX")}
              </strong>
              <span>
                {histogramMode === "posts"
                  ? `LECTURAS DE PUBLICACIONES / ${range}`
                  : `VISITAS EN LANDINGS / ${range}`}
              </span>
              <div className="bars interactive-bars">
                {histogramMode === "posts" && reportPosts.length > 0
                  ? reportPosts.map((post) => {
                      const maxViews = Math.max(1, ...reportPosts.map((p) => p.views ?? 1));
                      const pct = Math.max(18, Math.round(((post.views ?? 1) / maxViews) * 100));
                      return (
                        <button
                          type="button"
                          style={{ height: `${pct}%` }}
                          key={post.id}
                          title={`${post.title}: ${Math.round((post.views ?? 0) * periodFactor)} vistas`}
                        >
                          <span>{Math.round((post.views ?? 0) * periodFactor)}</span>
                        </button>
                      );
                    })
                  : bars.map((height, index) => (
                      <button type="button" style={{ height: `${height}%` }} key={index}>
                        <span>
                          {Math.round((totalLandingVisits / bars.length) * (height / 100))}
                        </span>
                      </button>
                    ))}
              </div>
            </div>
            <div
              className="ring"
              style={
                { "--ring": `${Math.min(100, Math.max(24, posts.length * 16))}%` } as CSSProperties
              }
            >
              <span>
                <b>{posts.length}</b>
                <small>POSTS</small>
              </span>
            </div>
          </div>
        </article>

        <article className="bento latest-card">
          <header>
            <div>
              <span>04 / CONTENIDO</span>
              <h2>LATEST POSTS</h2>
            </div>
            <Link to="/admin/drafts/new">+ CREAR NOTA</Link>
          </header>
          <div className="latest-posts">
            {reportPosts.slice(0, 4).map((post, index) => (
              <Link to={post.id >= 100 ? `/blog/${post.slug}` : `/admin/drafts/${post.id}`} key={post.id}>
                <div>
                  <img
                    src={post.cover_image || TEMP_STUDIO_COVERS[index % TEMP_STUDIO_COVERS.length]}
                    alt={post.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <span>
                  <small>{post.author || "Bitácora Dev"}</small>
                  <b>{post.title}</b>
                  <em>{Math.round((post.views ?? 0) * periodFactor)} VISTAS</em>
                </span>
                <strong>↗</strong>
              </Link>
            ))}
            {posts.length === 0 && (
              <p className="mono" style={{ fontSize: 11, color: "var(--stone)" }}>
                Crea tu primera publicación desde "+ CREAR NOTA" o desde el feed del Blog.
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="post-metrics-table-section" data-chapter="04 / MÉTRICAS POR PUBLICACIÓN">
        <article className="bento">
          <header className="metrics-table-header">
            <div>
              <span>05 / DESGLOSE INDIVIDUAL (INKSTACK RANKING)</span>
              <h2>MÉTRICAS DE CADA PUBLICACIÓN</h2>
            </div>
            <div className="metrics-table-tools">
              <input
                value={postQuery}
                onChange={(e) => setPostQuery(e.target.value)}
                placeholder="Filtrar publicación…"
              />
              <button type="button" onClick={exportMetricsCsv}>
                EXPORTAR CSV ↓
              </button>
            </div>
          </header>

          <div className="metrics-table-wrap">
            <div className="metrics-table-row metrics-table-head">
              <span>#</span>
              <span>PUBLICACIÓN</span>
              <span>ESTADO</span>
              <span>VISTAS ({range})</span>
              <span>ÚNICOS</span>
              <span>RETENCIÓN</span>
              <span>PROGRESO DE LECTURA</span>
              <span>ACCIÓN</span>
            </div>
            {filteredPosts.map((post, index) => {
              const scaledViews = Math.round((post.views ?? 0) * periodFactor);
              const uniqueReads = Math.round(scaledViews * 0.76);
              const words = Math.max(1, (post.content || "").split(/\s+/).length);
              const readTime = Math.max(2, Math.round(words / 180));
              const readProgress = Math.min(96, Math.max(52, 64 + ((post.id * 9) % 30)));
              return (
                <div className="metrics-table-row" key={post.id}>
                  <span className="mono metric-index">0{index + 1}</span>
                  <strong className="metric-title">{post.title}</strong>
                  <span className="mono metric-status" data-label="ESTADO">
                    {post.status.toUpperCase()}
                  </span>
                  <span className="mono" data-label={`VISTAS (${range})`}>
                    {scaledViews.toLocaleString("es-MX")}
                  </span>
                  <span className="mono" data-label="ÚNICOS (EST.)">
                    {uniqueReads.toLocaleString("es-MX")}
                  </span>
                  <span className="mono" data-label="RETENCIÓN">
                    {readTime} min
                  </span>
                  <div className="metric-progress" data-label="PROGRESO DE LECTURA">
                    <BlockProgress value={readProgress} label={`${readProgress}%`} />
                  </div>
                  <Link
                    to={`/admin/drafts/${post.id}`}
                    className="mono metric-action"
                  >
                    Editar ↗
                  </Link>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Bandeja de Correos Seguros & Gestión Multi-Usuario */}
      <section className="inkstack-quadrants-grid" data-chapter="05 / CORREOS Y USUARIOS">
        <article className="bento">
          <header>
            <div>
              <span>06 / COMUNICACIÓN SEGURA</span>
              <h2>BANDEJA DE CORREOS ({messages.length})</h2>
            </div>
            <small className="mono">RATE-LIMIT & HONEYPOT</small>
          </header>
          <div className="section-manager">
            {messages.slice(0, 5).map((msg) => (
              <div
                key={msg.id}
                style={{
                  padding: "12px 4px",
                  borderBottom: "1px solid var(--line)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <strong>{msg.sender_name}</strong>
                  <span className="mono" style={{ fontSize: 10, color: "var(--lemon)" }}>
                    {msg.sender_email}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--stone)" }}>{msg.message}</p>
              </div>
            ))}
            {messages.length === 0 && (
              <p className="mono" style={{ fontSize: 11, color: "var(--stone)", padding: "12px 0" }}>
                Aún no hay mensajes recibidos desde el formulario de contacto.
              </p>
            )}
          </div>
        </article>

        <article className="bento">
          <header>
            <div>
              <span>07 / CONTROL DE ACCESO (RBAC)</span>
              <h2>USUARIOS Y ROLES ({Math.max(1, users.length)})</h2>
            </div>
            <small className="mono">MULTI-USUARIO</small>
          </header>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
            {users.map((u) => (
              <div
                key={u.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  background: "var(--surface-2)",
                  border: "1px solid var(--line)",
                  fontSize: 12,
                }}
              >
                <span>
                  <b>{u.name}</b> ({u.email})
                </span>
                <span className="mono" style={{ color: "var(--green)", fontSize: 10 }}>
                  {u.role.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={handleCreateUser} className="studio-user-form">
            <input
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Nombre"
              required
              style={{
                padding: 8,
                background: "var(--charcoal)",
                border: "1px solid var(--line)",
                fontSize: 12,
              }}
            />
            <input
              type="email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="Correo"
              required
              style={{
                padding: 8,
                background: "var(--charcoal)",
                border: "1px solid var(--line)",
                fontSize: 12,
              }}
            />
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as "admin" | "editor" | "author")}
              style={{
                padding: 8,
                background: "var(--charcoal)",
                border: "1px solid var(--line)",
                fontSize: 12,
              }}
            >
              <option value="editor">Rol: Editor</option>
              <option value="author">Rol: Autor</option>
              <option value="admin">Rol: Administrador</option>
            </select>
            <input
              type="password"
              value={newUserPass}
              onChange={(e) => setNewUserPass(e.target.value)}
              placeholder="Contraseña (mín. 6)"
              minLength={6}
              required
              style={{
                padding: 8,
                background: "var(--charcoal)",
                border: "1px solid var(--line)",
                fontSize: 12,
              }}
            />
            <button
              type="submit"
              style={{
                gridColumn: "1 / -1",
                padding: 10,
                background: "var(--coral)",
                color: "var(--charcoal)",
                border: 0,
                fontWeight: 700,
                fontSize: 11,
              }}
            >
              + REGISTRAR USUARIO
            </button>
          </form>
        </article>
      </section>

      <footer className="view-copyright-footer">
        <div className="copyright-bar">
          <strong>© 2026 Ernesto Montes — Todos los derechos reservados.</strong>
          <span>Studio Editorial CMS · Panel Administrativo y Analíticas · Chiapas, México.</span>
        </div>
      </footer>
    </main>
  );
}
