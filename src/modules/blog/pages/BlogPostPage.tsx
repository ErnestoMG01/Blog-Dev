import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link, useParams } from "react-router-dom";
import { postsService, type Post } from "../../../api/posts.service";
import SEO from "../../../components/SEO";

const assetPath = (fileName: string) => `${import.meta.env.BASE_URL}assets/${fileName}`;

const FALLBACK_ARTICLE: Record<string, Post> = {
  "contratos-api-moderna": {
    id: 101,
    title: "Entender los contratos de una API moderna",
    slug: "contratos-api-moderna",
    excerpt:
      "Autenticación JWT, cabeceras, validación con Pydantic y las piezas que hacen confiable una arquitectura cliente-servidor.",
    content:
      "Construir una API sólida empieza por definir contratos claros entre el cliente y el servidor.\n\n### 1. Validación estricta en la entrada\nCuando cada endpoint valida sus esquemas con Pydantic y devuelve códigos HTTP semánticos, el frontend puede reaccionar con seguridad.\n\n```python\n@router.get('/portfolio', response_model=PortfolioPayloadOut)\ndef get_public_portfolio(db: Session = Depends(get_db)):\n    return {'theme': theme, 'sections': sections}\n```\n\n### 2. Seguridad y sesiones\nEl uso de tokens firmados con HMAC-SHA256 permite proteger operaciones críticas de escritura manteniendo las vistas de lectura rápidas y accesibles.",
    cover_image: assetPath("2f3c7.png"),
    status: "published",
    author: "Ernesto Montes",
    views: 640,
    created_at: "2026-03-12T12:00:00Z",
    updated_at: "2026-03-12T12:00:00Z",
    published_at: "2026-03-12T12:00:00Z",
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

  const coverUrl = post?.cover_image || assetPath("2f3c7.png");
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
