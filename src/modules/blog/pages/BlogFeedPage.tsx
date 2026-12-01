import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assetsService } from "../../../api/assets.service";
import { draftsService } from "../../../api/drafts.service";
import { postsService, type Post } from "../../../api/posts.service";
import BlockProgress from "../../../components/BlockProgress";
import ProgressRail from "../../../components/ProgressRail";
import SEO from "../../../components/SEO";
import { isAuthenticated } from "../../../services/authService";

const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}assets/${fileName}`;

const TEMP_BLOG_COVERS = [
  assetPath("temp-blog-01-api.jpg"),
  assetPath("temp-blog-02-python.jpg"),
  assetPath("temp-blog-03-ui.jpg"),
  assetPath("temp-blog-04-db.jpg"),
  assetPath("temp-blog-05-cicd.jpg"),
  assetPath("temp-blog-06-ai.jpg"),
];

const resolveCoverUrl = (rawUrl?: string | null, index = 0) => {
  const clean = rawUrl?.trim();
  if (!clean) return TEMP_BLOG_COVERS[index % TEMP_BLOG_COVERS.length];
  if (/^(https?:|data:|blob:)/i.test(clean)) return clean;
  if (clean.startsWith(import.meta.env.BASE_URL)) return clean;
  return `${import.meta.env.BASE_URL}${clean.replace(/^\/+/, "")}`;
};

type DisplayPost = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  readTime: number;
  views: number;
  readingProgress: number;
  publishedAt: string | null;
  coverUrl: string;
  isVideoCover: boolean;
};

const FALLBACK_POSTS: DisplayPost[] = [
  {
    id: 101,
    title: "Entender los contratos de una API moderna",
    slug: "contratos-api-moderna",
    category: "Arquitectura",
    excerpt:
      "Autenticación JWT, cabeceras, validación con Pydantic y las piezas que hacen confiable una arquitectura cliente-servidor.",
    content:
      "Construir una API sólida empieza por definir contratos claros entre el cliente y el servidor.\n\nCuando cada endpoint valida sus entradas y documenta sus respuestas, el frontend y el backend evolucionan sin fricción.",
    readTime: 8,
    views: 640,
    readingProgress: 84,
    publishedAt: "2026-03-12T12:00:00Z",
    coverUrl: TEMP_BLOG_COVERS[0],
    isVideoCover: false,
  },
  {
    id: 102,
    title: "Scripts pequeños en Python, gran impacto",
    slug: "scripts-python-impacto",
    category: "Python",
    excerpt:
      "Cómo pequeñas automatizaciones con Python y Pandas transformaron mi forma de abordar tareas repetitivas y análisis de datos.",
    content:
      "Automatizar un proceso manual no solo ahorra tiempo: elimina errores humanos y documenta la lógica del negocio en código reproducible.",
    readTime: 5,
    views: 510,
    readingProgress: 76,
    publishedAt: "2026-02-28T12:00:00Z",
    coverUrl: TEMP_BLOG_COVERS[1],
    isVideoCover: false,
  },
  {
    id: 103,
    title: "Diseñar antes de programar interfaces",
    slug: "disenar-antes-de-programar",
    category: "Frontend",
    excerpt:
      "Una nota práctica sobre sistemas de diseño, componentes en React y decisiones técnicas que mantienen limpio el código.",
    content:
      "Un boceto claro define jerarquía visual, estados interactivos y estructura de datos antes de escribir la primera línea de TypeScript.",
    readTime: 7,
    views: 438,
    readingProgress: 79,
    publishedAt: "2026-02-09T12:00:00Z",
    coverUrl: TEMP_BLOG_COVERS[2],
    isVideoCover: false,
  },
  {
    id: 104,
    title: "Modelado de datos relacionales en la nube",
    slug: "modelado-datos-nube",
    category: "Datos",
    excerpt:
      "Buenas prácticas al conectar FastAPI y SQLAlchemy con PostgreSQL en Supabase usando migraciones aditivas seguras.",
    content:
      "Preservar la integridad de los datos en producción requiere esquemas claros, índices bien elegidos y despliegues no destructivos.",
    readTime: 6,
    views: 385,
    readingProgress: 71,
    publishedAt: "2026-01-22T12:00:00Z",
    coverUrl: TEMP_BLOG_COVERS[3],
    isVideoCover: false,
  },
  {
    id: 105,
    title: "Despliegue continuo con GitHub Actions y Render",
    slug: "despliegue-continuo-ci-cd",
    category: "Ingeniería",
    excerpt:
      "Automatización de builds en Vite, validación de ramas y sincronización entre frontend estático y API en la nube.",
    content:
      "Un pipeline CI/CD bien configurado convierte cada commit en una entrega verificable y reduce el riesgo operativo.",
    readTime: 6,
    views: 342,
    readingProgress: 82,
    publishedAt: "2026-01-10T12:00:00Z",
    coverUrl: TEMP_BLOG_COVERS[4],
    isVideoCover: false,
  },
  {
    id: 106,
    title: "Visualización estadística e IA aplicada",
    slug: "visualizacion-estadistica-ia",
    category: "Datos",
    excerpt:
      "Explorando distribuciones, métricas de retención y modelos analíticos con SciPy, Pandas e interfaces interactivas.",
    content:
      "Traducir métricas crudas en representaciones visuales claras permite tomar mejores decisiones de producto e ingeniería.",
    readTime: 9,
    views: 298,
    readingProgress: 74,
    publishedAt: "2025-12-19T12:00:00Z",
    coverUrl: TEMP_BLOG_COVERS[5],
    isVideoCover: false,
  },
];

function mapPostToDisplay(post: Post, index: number): DisplayPost {
  const words = Math.max(1, (post.content || "").split(/\s+/).length);
  const readTime = Math.max(2, Math.round(words / 180));
  const categories = ["Arquitectura", "Frontend", "Python", "Datos", "Ingeniería"];
  const coverUrl = resolveCoverUrl(post.cover_image, index);
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    category: categories[index % categories.length],
    excerpt: post.excerpt || "Nota técnica publicada desde el CMS.",
    content: post.content,
    readTime,
    views: post.views ?? 0,
    readingProgress: Math.min(96, Math.max(52, 64 + ((post.id * 9) % 30))),
    publishedAt: post.published_at ?? null,
    coverUrl,
    isVideoCover: /\.(mp4|webm|ogg)(\?|$)/i.test(coverUrl),
  };
}

export function BlogFeedPage() {
  const navigate = useNavigate();
  const isAdmin = isAuthenticated();
  const [rawPosts, setRawPosts] = useState<Post[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [archive, setArchive] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [menu, setMenu] = useState<number | null>(null);
  const [composer, setComposer] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);

  // Facebook-style composer fields
  const [newTitle, setNewTitle] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const loadPosts = async () => {
    try {
      const list = await postsService.list();
      setRawPosts(list);
      if (list.length > 0 && expanded === null) {
        setExpanded(list[0].id);
      }
    } catch {
      if (expanded === null) setExpanded(FALLBACK_POSTS[0].id);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, []);

  const posts: DisplayPost[] = useMemo(() => {
    if (rawPosts.length > 0) {
      return rawPosts.map((p, idx) => mapPostToDisplay(p, idx));
    }
    return FALLBACK_POSTS;
  }, [rawPosts]);

  const categories = useMemo(
    () => ["Todas", ...Array.from(new Set(posts.map((post) => post.category)))],
    [posts],
  );

  const filtered = useMemo(
    () =>
      posts.filter(
        (post) =>
          (category === "Todas" || post.category === category) &&
          `${post.title} ${post.excerpt}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [posts, category, query],
  );

  const handleUploadMedia = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await assetsService.upload(file);
      setNewMediaUrl(uploaded.url);
      setFeedback("Imagen adjuntada correctamente.");
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "No se pudo subir el archivo.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleCreatePost = async (publishNow: boolean) => {
    if (!newTitle.trim() || !newContent.trim()) {
      setFeedback("Completa el título y el contenido de la publicación.");
      return;
    }
    setSubmitting(true);
    setFeedback("");
    try {
      const slug = newTitle
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const created = await draftsService.create({
        title: newTitle.trim(),
        slug,
        excerpt: newExcerpt.trim() || newContent.trim().slice(0, 140),
        content: newContent.trim(),
        cover_image: newMediaUrl.trim() || undefined,
        author: "Ernesto Montes",
      });
      if (publishNow) {
        await draftsService.publish(created.id);
        setFeedback("¡Publicación creada y publicada en el feed!");
      } else {
        setFeedback("Borrador guardado en el CMS.");
      }
      setNewTitle("");
      setNewExcerpt("");
      setNewContent("");
      setNewMediaUrl("");
      setComposer(false);
      await loadPosts();
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "Error al guardar la publicación.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnpublish = async (id: number) => {
    if (!window.confirm("¿Pasar esta publicación a borrador?")) return;
    try {
      await postsService.unpublish(id);
      setMenu(null);
      await loadPosts();
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "No se pudo pasar a borrador.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Eliminar esta publicación permanentemente?")) return;
    try {
      await postsService.remove(id);
      setMenu(null);
      await loadPosts();
    } catch (reason) {
      setFeedback(reason instanceof Error ? reason.message : "No se pudo eliminar.");
    }
  };

  return (
    <main className="dark-app" id="top">
      <SEO
        title="Bitácora Dev | Artículos y Experimentos de Ingeniería"
        description="Capítulos técnicos sobre arquitectura de software, frontend, Python, datos y aprendizaje continuo."
      />
      <ProgressRail label="02 / BITÁCORA" />

      <section className="blog-intro" data-chapter="01 / CAPÍTULOS">
        <div>
          <p className="scribble">Bitácora / Content</p>
          <h1>
            CAPÍTULOS
            <br />
            <span>EN PROCESO</span>
          </h1>
        </div>
        <p>
          Notas desde la práctica: arquitectura, frontend, datos y la disciplina de aprender
          construyendo.
        </p>
      </section>

      <section className="chapter-stage">
        {posts.slice(0, 6).map((post, index) => {
          const open = expanded === post.id;
          return (
            <article
              className={`chapter-strip chapter-${index + 1} ${open ? "is-expanded" : ""}`}
              key={post.id}
              onClick={() => setExpanded(open ? null : post.id)}
            >
              <div className="chapter-image">
                {post.isVideoCover ? (
                  <video
                    src={post.coverUrl}
                    muted
                    loop
                    playsInline
                    autoPlay
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <img
                    src={post.coverUrl}
                    alt={`Ilustración de ${post.title}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                )}
                <span>NOTA {String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="chapter-copy">
                <p>
                  {post.category} / {post.readTime} MIN
                </p>
                <h2>{post.title}</h2>
                {open && (
                  <>
                    <p>{post.excerpt}</p>
                    <BlockProgress value={post.readingProgress} label="Progreso de lectura" />
                    <Link to={`/blog/${post.slug}`}>Leer nota completa ↗</Link>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <div className="archive-trigger">
        <button type="button" onClick={() => setArchive(!archive)}>
          Ver todas las notas — Archivo completo ({posts.length}){" "}
          <span>{archive ? "−" : "+"}</span>
        </button>
      </div>

      {archive && (
        <section className="archive-panel" data-chapter="02 / ARCHIVO">
          <div className="archive-tools">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar en la bitácora…"
            />
            <div>
              {categories.map((item) => (
                <button
                  type="button"
                  className={category === item ? "active" : ""}
                  onClick={() => setCategory(item)}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="archive-list">
            {filtered.map((post, index) => (
              <Link to={`/blog/${post.slug}`} key={post.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{post.title}</b>
                <small>
                  {post.category} / {post.readTime} MIN · {post.views} VISTAS
                </small>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="feed" data-chapter="03 / PUBLICACIONES">
        <div className="feed-inner">
          <header className="feed-header">
            <span>FEED / CONSTRUYENDO EN PÚBLICO</span>
            <h2>PUBLICACIONES</h2>
            {isAdmin && <small className="admin-live-indicator">● ADMIN ACTIVO</small>}
          </header>

          {feedback && (
            <div className="studio-notice" role="status" style={{ margin: "0 0 18px" }}>
              {feedback}
            </div>
          )}

          {isAdmin && (
            <div className="composer">
              <div className="avatar" style={{ overflow: "hidden", padding: 0 }}>
                <img src={assetPath("2f3c7.png")} alt="Ernesto Montes" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <button
                type="button"
                className="composer-prompt"
                onClick={() => setComposer(!composer)}
              >
                ¿Qué estás construyendo o aprendiendo hoy, Ernesto?
              </button>
              {composer && (
                <div className="composer-expanded">
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Título de la nota"
                  />
                  <input
                    value={newExcerpt}
                    onChange={(e) => setNewExcerpt(e.target.value)}
                    placeholder="Resumen corto (opcional)"
                  />
                  <textarea
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Escribe una idea en Markdown, pega código o documenta un hallazgo…"
                    rows={5}
                  />
                  <input
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder="URL de foto o video (.mp4 / imagen), o sube un archivo abajo"
                  />
                  <div>
                    <label style={{ cursor: "pointer", padding: "10px 13px", border: "1px solid var(--line)", fontSize: 11 }}>
                      {uploading ? "Subiendo..." : "Subir Foto"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleUploadMedia}
                        disabled={uploading}
                        style={{ display: "none" }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setNewContent((prev) => `${prev}\n\n\`\`\`ts\n// Código de ejemplo\n\`\`\`\n`)
                      }
                    >
                      + Bloque de código
                    </button>
                    <Link to="/admin/drafts/new">Editor avanzado ↗</Link>
                  </div>
                  <div className="composer-actions">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleCreatePost(false)}
                    >
                      Guardar borrador
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      style={{ background: "var(--coral)", color: "var(--charcoal)", fontWeight: 700 }}
                      onClick={() => void handleCreatePost(true)}
                    >
                      {submitting ? "Publicando..." : "Publicar ahora"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="post-feed">
            {filtered.slice(0, visibleCount).map((post) => (
              <article className="post-card" key={post.id}>
                <header>
                  <div className="avatar" style={{ overflow: "hidden", padding: 0 }}>
                    <img src={assetPath("2f3c7.png")} alt="Ernesto Montes" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div>
                    <strong>Ernesto Montes</strong>
                    <span>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("es-MX", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "Publicado"}{" "}
                      · <b>PUBLICADO</b>
                    </span>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      className="more-button"
                      onClick={() => setMenu(menu === post.id ? null : post.id)}
                      aria-label="Acciones de la publicación"
                    >
                      •••
                    </button>
                  )}
                  {isAdmin && menu === post.id && (
                    <div className="post-menu">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/drafts/${post.id}`)}
                      >
                        Editar publicación
                      </button>
                      <button type="button" onClick={() => void handleUnpublish(post.id)}>
                        Pasar a borrador
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExpanded(post.id);
                          setMenu(null);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Destacar en carrusel
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => void handleDelete(post.id)}
                      >
                        Eliminar publicación
                      </button>
                    </div>
                  )}
                </header>
                <div className="post-cover">
                  {post.isVideoCover ? (
                    <video
                      src={post.coverUrl}
                      controls
                      playsInline
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <img
                      src={post.coverUrl}
                      alt={post.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  )}
                  <span>{post.category}</span>
                </div>
                <div className="post-content">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <BlockProgress value={post.readingProgress} label="Progreso de lectura" />
                  <div className="post-stats">
                    <span>{post.views.toLocaleString("es-MX")} vistas</span>
                    <div style={{ display: "flex", gap: 16 }}>
                      <a
                        href="https://github.com/ErnestoMG01?tab=repositories"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        Repositorios ↗
                      </a>
                      <Link to={`/blog/${post.slug}`}>Leer {post.readTime} min →</Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="archive-trigger" style={{ paddingBottom: 0 }}>
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 4)}
              >
                Cargar más publicaciones ({filtered.length - visibleCount} restantes){" "}
                <span>↓</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <footer className="view-copyright-footer">
        <div className="copyright-bar">
          <strong>© 2026 Ernesto Montes — Todos los derechos reservados.</strong>
          <span>Bitácora Dev · Contenido técnico y artículos originales · Chiapas, México.</span>
        </div>
      </footer>
    </main>
  );
}

export default BlogFeedPage;
