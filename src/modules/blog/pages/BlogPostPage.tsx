import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link, useParams } from "react-router-dom";
import { postsService, type Post } from "../../../api/posts.service";
import SEO from "../../../components/SEO";

const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}assets/${fileName}`;

const SLUG_COVERS: Record<string, string> = {
  "contratos-api-moderna": assetPath("temp-blog-01-api.jpg"),
  "scripts-python-impacto": assetPath("temp-blog-02-python.jpg"),
  "disenar-antes-de-programar": assetPath("temp-blog-03-ui.jpg"),
  "modelado-datos-nube": assetPath("temp-blog-04-db.jpg"),
  "despliegue-continuo-ci-cd": assetPath("temp-blog-05-cicd.jpg"),
  "visualizacion-estadistica-ia": assetPath("temp-blog-06-ai.jpg"),
};

const FALLBACK_COVERS = Object.values(SLUG_COVERS);

const resolveArticleCover = (rawUrl?: string | null, slug?: string) => {
  const clean = rawUrl?.trim();
  if (clean) {
    if (/^(https?:|data:|blob:)/i.test(clean)) return clean;
    if (clean.startsWith(import.meta.env.BASE_URL)) return clean;
    return `${import.meta.env.BASE_URL}${clean.replace(/^\/+/, "")}`;
  }
  if (slug && SLUG_COVERS[slug]) return SLUG_COVERS[slug];
  const hash = (slug || "").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return FALLBACK_COVERS[hash % FALLBACK_COVERS.length];
};

const FALLBACK_ARTICLE: Record<string, Post> = {
  "contratos-api-moderna": {
    id: 101,
    title: "Entender los contratos de una API moderna",
    slug: "contratos-api-moderna",
    excerpt:
      "Autenticación JWT, cabeceras, validación con Pydantic y las piezas que hacen confiable una arquitectura cliente-servidor.",
    content:
      "Construir una API sólida empieza por definir contratos claros entre el cliente y el servidor.\n\n### 1. Validación estricta en la entrada\nCuando cada endpoint valida sus esquemas con Pydantic y devuelve códigos HTTP semánticos, el frontend puede reaccionar con seguridad.\n\n```python\n@router.get('/portfolio', response_model=PortfolioPayloadOut)\ndef get_public_portfolio(db: Session = Depends(get_db)):\n    return {'theme': theme, 'sections': sections}\n```\n\n### 2. Seguridad y sesiones\nEl uso de tokens firmados con HMAC-SHA256 permite proteger operaciones críticas de escritura manteniendo las vistas de lectura rápidas y accesibles.",
    cover_image: SLUG_COVERS["contratos-api-moderna"],
    status: "published",
    author: "Ernesto Montes",
    views: 640,
    created_at: "2026-03-12T12:00:00Z",
    updated_at: "2026-03-12T12:00:00Z",
    published_at: "2026-03-12T12:00:00Z",
  },
  "scripts-python-impacto": {
    id: 102,
    title: "Scripts pequeños en Python, gran impacto",
    slug: "scripts-python-impacto",
    excerpt:
      "Cómo pequeñas automatizaciones con Python y Pandas transformaron mi forma de abordar tareas repetitivas y análisis de datos.",
    content:
      "Automatizar un proceso manual no solo ahorra tiempo: elimina errores humanos y documenta la lógica del negocio en código reproducible.\n\n### Automatización de extremo a extremo\nAl estructurar scripts con funciones puras, lectura tipada de archivos y reportes claros, tareas de horas se reducen a segundos.",
    cover_image: SLUG_COVERS["scripts-python-impacto"],
    status: "published",
    author: "Ernesto Montes",
    views: 510,
    created_at: "2026-02-28T12:00:00Z",
    updated_at: "2026-02-28T12:00:00Z",
    published_at: "2026-02-28T12:00:00Z",
  },
  "disenar-antes-de-programar": {
    id: 103,
    title: "Diseñar antes de programar interfaces",
    slug: "disenar-antes-de-programar",
    excerpt:
      "Una nota práctica sobre sistemas de diseño, componentes en React y decisiones técnicas que mantienen limpio el código.",
    content:
      "Un boceto claro define jerarquía visual, estados interactivos y estructura de datos antes de escribir la primera línea de TypeScript.\n\n### Tokens visuales y consistencia\nSeparar paleta, tipografía y espaciado permite escalar vistas completas sin perder cohesión editorial.",
    cover_image: SLUG_COVERS["disenar-antes-de-programar"],
    status: "published",
    author: "Ernesto Montes",
    views: 438,
    created_at: "2026-02-09T12:00:00Z",
    updated_at: "2026-02-09T12:00:00Z",
    published_at: "2026-02-09T12:00:00Z",
  },
  "modelado-datos-nube": {
    id: 104,
    title: "Modelado de datos relacionales en la nube",
    slug: "modelado-datos-nube",
    excerpt:
      "Buenas prácticas al conectar FastAPI y SQLAlchemy con PostgreSQL en Supabase usando migraciones aditivas seguras.",
    content:
      "Preservar la integridad de los datos en producción requiere esquemas claros, índices bien elegidos y despliegues no destructivos.",
    cover_image: SLUG_COVERS["modelado-datos-nube"],
    status: "published",
    author: "Ernesto Montes",
    views: 385,
    created_at: "2026-01-22T12:00:00Z",
    updated_at: "2026-01-22T12:00:00Z",
    published_at: "2026-01-22T12:00:00Z",
  },
  "despliegue-continuo-ci-cd": {
    id: 105,
    title: "Despliegue continuo con GitHub Actions y Render",
    slug: "despliegue-continuo-ci-cd",
    excerpt:
      "Automatización de builds en Vite, validación de ramas y sincronización entre frontend estático y API en la nube.",
    content:
      "Un pipeline CI/CD bien configurado convierte cada commit en una entrega verificable y reduce el riesgo operativo en producción.",
    cover_image: SLUG_COVERS["despliegue-continuo-ci-cd"],
    status: "published",
    author: "Ernesto Montes",
    views: 342,
    created_at: "2026-01-10T12:00:00Z",
    updated_at: "2026-01-10T12:00:00Z",
    published_at: "2026-01-10T12:00:00Z",
  },
  "visualizacion-estadistica-ia": {
    id: 106,
    title: "Visualización estadística e IA aplicada",
    slug: "visualizacion-estadistica-ia",
    excerpt:
      "Explorando distribuciones, métricas de retención y modelos analíticos con SciPy, Pandas e interfaces interactivas.",
    content:
      "Traducir métricas crudas en representaciones visuales claras permite tomar mejores decisiones de producto e ingeniería.",
    cover_image: SLUG_COVERS["visualizacion-estadistica-ia"],
    status: "published",
    author: "Ernesto Montes",
    views: 298,
    created_at: "2025-12-19T12:00:00Z",
    updated_at: "2025-12-19T12:00:00Z",
    published_at: "2025-12-19T12:00:00Z",
  },
};

export function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!slug) return;
    postsService
      .get(slug)
      .then(setPost)
      .catch(() => {
        setPost(
          FALLBACK_ARTICLE[slug] ?? {
            ...FALLBACK_ARTICLE["contratos-api-moderna"],
            slug,
            title: slug.replace(/-/g, " ").toUpperCase(),
          },
        );
      });
  }, [slug]);

  useEffect(() => {
    if (!post?.slug || post.id >= 100) return;
    const storageKey = `viewed_post_${post.slug}`;
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey, "true");
    postsService.registerPostView(post.slug).catch(() => {
      sessionStorage.removeItem(storageKey);
    });
  }, [post]);

  const coverUrl = resolveArticleCover(post?.cover_image, post?.slug ?? slug);
  const isVideo = /\.(mp4|webm|ogg)(\?|$)/i.test(coverUrl);
  const readTime = Math.max(2, Math.round((post?.content?.split(/\s+/).length || 360) / 180));

  return (
    <main className="article-view article-twilight" id="top">
      {post && (
        <SEO
          title={`${post.title} | Bitácora Dev`}
          description={post.excerpt}
          image={post.cover_image}
          type="article"
        />
      )}
      <div className="reading-head">
        <i style={{ width: `${progress}%` }} />
        <span>LECTURA — {progress}%</span>
      </div>
      <nav className="article-nav">
        <Link to="/blog">← Volver a la bitácora</Link>
        <Link to="/">EM/</Link>
      </nav>
      {post && (
        <>
          <header>
            <span className="article-kicker">BITÁCORA DEV · NOTA TÉCNICA</span>
            <p>INGENIERÍA DE SOFTWARE / {readTime} MIN DE LECTURA</p>
            <h1>{post.title}</h1>
            <div>
              <span>POR {(post.author || "ERNESTO MONTES").toUpperCase()}</span>
              <span>CHIAPAS, MÉXICO</span>
              <span>{post.views ?? 0} VISTAS</span>
            </div>
          </header>
          <div className="article-hero">
            {isVideo ? (
              <video
                src={coverUrl}
                controls
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <img
                src={coverUrl}
                alt={post.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            <div className="article-sunset-mark">EM / FIELD NOTE</div>
          </div>
          <article>
            <span className="article-side-note">CONSTRUIR · OBSERVAR · DOCUMENTAR</span>
            <p className="article-lead">{post.excerpt}</p>
            <div className="cms-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
            </div>
            <aside>
              <span className="scribble">nota de campo</span>
              <b>
                La claridad llega después de construir, observar y volver a nombrar el problema.
              </b>
            </aside>
          </article>
        </>
      )}
      <footer className="article-footer-stack">
        <div className="article-footer-top">
          <p>FIN DE LA NOTA / {progress}% COMPLETADO</p>
          <Link to="/blog">Explorar otros capítulos →</Link>
        </div>
        <div className="copyright-bar">
          <strong>© 2026 Ernesto Montes — Todos los derechos reservados.</strong>
          <span>
            Artículo publicado en Bitácora Dev · Prohibida su reproducción sin citar al autor.
          </span>
        </div>
      </footer>
    </main>
  );
}

export default BlogPostPage;
