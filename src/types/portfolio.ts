export type PortfolioItem = {
  id?: string | null;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  meta?: string | null;
  progress?: number | null;
  media_url?: string | null;
  media_type?: "image" | "video" | null;
};

export type StyleOverride = {
  background?: string;
  text?: string;
  accent?: string;
};

export type PortfolioSection = {
  id: number;
  page_slug: string;
  section_key: string;
  section_type: string;
  nav_label: string | null;
  title: string;
  order_index: number;
  is_visible: boolean;
  style_override: StyleOverride;
  content_data: {
    eyebrow?: string;
    description?: string;
    items?: PortfolioItem[];
    [key: string]: any;
  };
};

export type ManagedLanding = {
  id: string;
  name: string;
  path: string;
  visits: number;
  uniqueVisitors: number;
  avgRetentionMin: number;
  color: string;
  visitsPublic?: number;
  visitsOwner?: number;
  visitsTotal?: number;
};

export type PortfolioTheme = {
  id: number;
  palette: Record<string, string>;
  site_meta: {
    monogram?: string;
    brand_name?: string;
    role_subtitle?: string;
    location?: string;
    author_image?: string;
    github_url?: string;
    email?: string;
    copyright?: string;
    managed_landings?: ManagedLanding[];
    [key: string]: any;
  };
};

export type PortfolioPayload = {
  theme: PortfolioTheme;
  sections: PortfolioSection[];
};

export type TopPostMetric = {
  id: number;
  title: string;
  slug: string;
  status?: string;
  views: number;
  views_public?: number;
  views_owner?: number;
  views_total?: number;
  unique_visitors?: number;
  read_time_min?: number;
  reading_progress?: number;
  published_at: string | null;
};

export type DashboardMetrics = {
  drafts: number;
  posts: number;
  views: number;
  views_public?: number;
  views_owner?: number;
  views_total?: number;
  landing_views?: number;
  landing_views_public?: number;
  landing_views_owner?: number;
  landing_views_total?: number;
  exclude_owner?: boolean;
  total_sections?: number;
  visible_sections?: number;
  messages_count?: number;
  users_count?: number;
  managed_landings?: ManagedLanding[];
  landings?: ManagedLanding[];
  top_posts?: TopPostMetric[];
};

export type ContactMessage = {
  id: number;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "editor" | "author";
  active: boolean;
  created_at: string;
};

export const DEFAULT_MANAGED_LANDINGS: ManagedLanding[] = [
  {
    id: "main",
    name: "Portafolio Principal",
    path: "/",
    visits: 4820,
    uniqueVisitors: 3640,
    avgRetentionMin: 4.8,
    color: "#FF5E54",
  },
  {
    id: "laboratorio-ia",
    name: "Landing Proyectos & IA",
    path: "/p/laboratorio-ia",
    visits: 2190,
    uniqueVisitors: 1710,
    avgRetentionMin: 5.4,
    color: "#2BBF5D",
  },
  {
    id: "servicios-software",
    name: "Plantilla Servicios Dev",
    path: "/p/servicios-software",
    visits: 1390,
    uniqueVisitors: 1085,
    avgRetentionMin: 3.9,
    color: "#1283EB",
  },
];

export const DEFAULT_PORTFOLIO_SECTIONS: PortfolioSection[] = [
  {
    id: 1,
    page_slug: "main",
    section_key: "top",
    section_type: "hero",
    nav_label: "Inicio",
    title: "Presentación Principal",
    order_index: 0,
    is_visible: true,
    style_override: { accent: "#d45e37" },
    content_data: {
      eyebrow: "ESTUDIANTE DE INGENIERÍA / DESARROLLADOR",
      description:
        "Hola, soy Ernesto Montes. Construyo software funcional, interfaces con identidad y documento lo que aprendo en el camino desde Chiapas, México.",
      items: [],
    },
  },
  {
    id: 2,
    page_slug: "main",
    section_key: "about",
    section_type: "about",
    nav_label: "Sobre mí",
    title: "¿Quién soy?",
    order_index: 1,
    is_visible: true,
    style_override: { accent: "#dcae44" },
    content_data: {
      eyebrow: "UN RETRATO EN PROCESO",
      description:
        "Soy estudiante de ingeniería de software. Disfruto construir sistemas útiles, entender cómo funciona la tecnología por dentro y compartir el proceso en público.",
      items: [
        {
          id: "fact-1",
          title: "Desarrollo Web Full-Stack",
          meta: "APRENDIENDO AHORA",
          description:
            "Construcción de aplicaciones con React, TypeScript, FastAPI y bases de datos relacionales en la nube.",
          progress: 88,
        },
        {
          id: "fact-2",
          title: "Arquitectura de Software",
          meta: "ME INTERESA",
          description:
            "Diseño modular, contratos de API claros, seguridad JWT y patrones limpios.",
          progress: 82,
        },
        {
          id: "fact-3",
          title: "IA + Ciencia de Datos",
          meta: "EXPLORANDO",
          description:
            "Automatización, análisis estadístico con Python, Pandas, SciPy y visualización interactiva.",
          progress: 78,
        },
      ],
    },
  },
  {
    id: 3,
    page_slug: "main",
    section_key: "tools",
    section_type: "tools",
    nav_label: "Herramientas",
    title: "Herramientas que uso",
    order_index: 2,
    is_visible: true,
    style_override: { accent: "#2bbf5d" },
    content_data: {
      eyebrow: "LA CAJA DE HERRAMIENTAS DIARIA",
      description: "Las tecnologías con las que diseño, programo y despliego proyectos.",
      items: [
        {
          id: "tool-1",
          title: "React & TypeScript",
          meta: "Frontend",
          description: "Interfaces modulares, hooks personalizados, SPA routing y tipado estricto.",
          progress: 90,
        },
        {
          id: "tool-2",
          title: "Python, Pandas & SciPy",
          meta: "Datos & IA",
          description: "Análisis estadístico, scripts de automatización y paneles con Streamlit.",
          progress: 86,
        },
        {
          id: "tool-3",
          title: "FastAPI & PostgreSQL",
          meta: "Backend",
          description:
            "APIs RESTful autenticadas con JWT, SQLAlchemy ORM y despliegue en Render + Supabase.",
          progress: 85,
        },
        {
          id: "tool-4",
          title: "Tailwind CSS & Figma",
          meta: "Frontend",
          description:
            "Sistemas de diseño responsivos, animaciones 2D editoriales y prototipado visual.",
          progress: 88,
        },
        {
          id: "tool-5",
          title: "Git, GitHub & CI/CD",
          meta: "Backend",
          description:
            "Flujos de control de versiones y despliegue automatizado con GitHub Actions.",
          progress: 84,
        },
        {
          id: "tool-6",
          title: "Node.js & SQL",
          meta: "Datos & IA",
          description: "Modelado de datos, consultas optimizadas y servicios web.",
          progress: 80,
        },
      ],
    },
  },
  {
    id: 4,
    page_slug: "main",
    section_key: "projects",
    section_type: "projects",
    nav_label: "Proyectos",
    title: "Cosas que he creado",
    order_index: 3,
    is_visible: true,
    style_override: { accent: "#d45e37" },
    content_data: {
      eyebrow: "TRABAJO SELECCIONADO / 2024—2026",
      description: "Proyectos reales con código conectado a mis repositorios de GitHub.",
      items: [
        {
          id: "proj-1",
          title: "ANALIZADOR ESTADÍSTICO",
          meta: "PYTHON / STREAMLIT / PANDAS / SCIPY",
          description:
            "Aplicación interactiva de análisis estadístico que convierte datos complejos en historias visuales fáciles de interpretar.",
          progress: 94,
          subtitle: "https://github.com/ErnestoMG01?tab=repositories",
          media_url: "assets/temp-proj-stats.jpg",
          media_type: "image",
        },
        {
          id: "proj-2",
          title: "AGRODATA",
          meta: "REACT / NODE.JS / REST API",
          description:
            "Plataforma dirigida a agrónomos para llevar registro estructurado de cultivos, parcelas y seguimiento de clientes.",
          progress: 88,
          subtitle: "https://github.com/ErnestoMG01?tab=repositories",
          media_url: "assets/temp-proj-agrodata.jpg",
          media_type: "image",
        },
        {
          id: "proj-3",
          title: "NÓMINA RELOJ CHECADOR",
          meta: "PYTHON / AUTOMATIZACIÓN / DATOS",
          description:
            "Formateador y procesador automatizado de registros de asistencia para agilizar el cálculo de nómina.",
          progress: 92,
          subtitle: "https://github.com/ErnestoMG01/Nomina-RelojChecador",
          media_url: "assets/temp-proj-nomina.jpg",
          media_type: "image",
        },
      ],
    },
  },
  {
    id: 5,
    page_slug: "main",
    section_key: "events",
    section_type: "events",
    nav_label: "Eventos",
    title: "Eventos y Trayectoria",
    order_index: 4,
    is_visible: true,
    style_override: { accent: "#1283eb" },
    content_data: {
      eyebrow: "AGENDA / ENCUENTROS / COMUNIDAD",
      description:
        "Espacios para aprender en público, compartir procesos y colaborar con otros desarrolladores.",
      items: [
        {
          id: "ev-1",
          title: "Dev Meetup: Construir para aprender",
          meta: "18 ABR 2026 · CHIAPAS / PRESENCIAL",
          description:
            "Conversaciones técnicas, revisión de arquitectura y demostración de proyectos estudiantiles en proceso.",
          progress: 100,
        },
        {
          id: "ev-2",
          title: "Semana de Ingeniería de Software UP",
          meta: "09 MAY 2026 · CAMPUS UNIVERSITARIO",
          description:
            "Jornada académica dedicada a compartir experimentos de desarrollo web, APIs y bases de datos en la nube.",
          progress: 90,
        },
        {
          id: "ev-3",
          title: "Sesión abierta de Laboratorio & Código",
          meta: "21 JUN 2026 · EN LÍNEA / 18:30 H",
          description:
            "Presentación en vivo de prototipos Full-Stack, despliegue continuo y lecciones aprendidas.",
          progress: 85,
        },
      ],
    },
  },
  {
    id: 6,
    page_slug: "main",
    section_key: "certifications",
    section_type: "certifications",
    nav_label: null,
    title: "Certificaciones",
    order_index: 5,
    is_visible: true,
    style_override: { accent: "#dcae44" },
    content_data: {
      eyebrow: "FORMACIÓN CONTINUA / CREDENCIALES",
      description: "Evidencias verificadas de una ruta de aprendizaje constante.",
      items: [
        {
          id: "cert-1",
          title: "Python para Análisis de Datos",
          meta: "RUTA DE DATOS · EMITIDO 2025",
          description:
            "Procesamiento de estructuras de datos, visualización estadística y automatización con Python.",
          progress: 100,
        },
        {
          id: "cert-2",
          title: "Fundamentos de Desarrollo Web Full-Stack",
          meta: "DESARROLLO WEB · EMITIDO 2025",
          description:
            "Arquitectura cliente-servidor, componentes modernos en React, consumo de APIs REST y diseño responsivo.",
          progress: 100,
        },
        {
          id: "cert-3",
          title: "Git, GitHub y Flujos Colaborativos",
          meta: "CONTROL DE VERSIONES · EMITIDO 2026",
          description:
            "Gestión de ramas, pull requests, resolución de conflictos y despliegue automatizado con GitHub Pages.",
          progress: 100,
        },
      ],
    },
  },
  {
    id: 7,
    page_slug: "main",
    section_key: "journal",
    section_type: "blog",
    nav_label: "Bitácora",
    title: "Desde la Bitácora Dev",
    order_index: 6,
    is_visible: true,
    style_override: { accent: "#d45e37" },
    content_data: {
      eyebrow: "NOTAS DE INGENIERÍA EN PÚBLICO",
      description:
        "Artículos técnicos, decisiones de arquitectura y experimentos documentados mientras construyo software.",
      items: [
        {
          id: "b-1",
          title: "Entender los contratos de una API moderna",
          meta: "ARQUITECTURA / 8 MIN",
          description:
            "Autenticación JWT, cabeceras, validación con Pydantic y comunicación segura entre frontend y backend.",
          progress: 90,
        },
        {
          id: "b-2",
          title: "Scripts pequeños en Python, gran impacto",
          meta: "PYTHON / 5 MIN",
          description:
            "Cómo pequeñas automatizaciones transformaron mi flujo de trabajo repetitivo.",
          progress: 85,
        },
        {
          id: "b-3",
          title: "Diseñar la arquitectura antes de programar",
          meta: "INGENIERÍA / 7 MIN",
          description:
            "Decisiones, modelos de datos y bocetos técnicos que ahorran horas de refactorización.",
          progress: 80,
        },
      ],
    },
  },
  {
    id: 8,
    page_slug: "main",
    section_key: "contact",
    section_type: "contact",
    nav_label: "Contacto",
    title: "Construyamos algo",
    order_index: 7,
    is_visible: true,
    style_override: { accent: "#dcae44" },
    content_data: {
      eyebrow: "¿construimos algo?",
      description:
        "¿Tienes un proyecto, una vacante o una idea técnica? Envíame un mensaje seguro, escríbeme a mg.ernesto.ids@gmail.com o revisa mis repositorios en GitHub.",
      items: [],
    },
  },
];
