import { apiClient } from "./client";
import type {
  AdminUser,
  ContactMessage,
  DashboardMetrics,
  PortfolioPayload,
  PortfolioSection,
  PortfolioTheme,
  StyleOverride,
} from "../types/portfolio";

export type CreateSectionInput = {
  page_slug?: string;
  section_key?: string;
  section_type: string;
  nav_label?: string | null;
  title: string;
  is_visible?: boolean;
  style_override?: StyleOverride;
  content_data?: Record<string, any>;
};

export type UpdateSectionInput = {
  page_slug?: string;
  nav_label?: string | null;
  title?: string;
  order_index?: number;
  is_visible?: boolean;
  style_override?: StyleOverride;
  content_data?: Record<string, any>;
};

export const portfolioService = {
  getPublic: (pageSlug = "main") =>
    apiClient<PortfolioPayload>(`/portfolio?page_slug=${encodeURIComponent(pageSlug)}`),
  registerLandingView: (pageSlug = "main") =>
    apiClient<{
      landing_views: number;
      landing_views_public?: number;
      landing_views_owner?: number;
      landing_views_page?: number;
      page_slug?: string;
      owner_view?: boolean;
    }>(`/portfolio/view?page_slug=${encodeURIComponent(pageSlug)}`, { method: "POST" }),
  getAdmin: (pageSlug?: string) =>
    apiClient<PortfolioPayload>(
      pageSlug ? `/portfolio/admin?page_slug=${encodeURIComponent(pageSlug)}` : "/portfolio/admin",
    ),
  updateTheme: (payload: { palette?: Record<string, string>; site_meta?: Record<string, any> }) =>
    apiClient<PortfolioTheme>("/portfolio/theme", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  resetTheme: () =>
    apiClient<PortfolioTheme>("/portfolio/theme/reset", {
      method: "POST",
    }),
  createSection: (payload: CreateSectionInput) =>
    apiClient<PortfolioSection>("/portfolio/sections", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  duplicateSection: (sectionId: number, targetPageSlug?: string) =>
    apiClient<PortfolioSection>(
      `/portfolio/sections/${sectionId}/duplicate${
        targetPageSlug ? `?target_page_slug=${encodeURIComponent(targetPageSlug)}` : ""
      }`,
      { method: "POST" },
    ),
  updateSection: (sectionId: number, payload: UpdateSectionInput) =>
    apiClient<PortfolioSection>(`/portfolio/sections/${sectionId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteSection: (sectionId: number) =>
    apiClient<void>(`/portfolio/sections/${sectionId}`, {
      method: "DELETE",
    }),
  reorderSections: (orderedIds: number[]) =>
    apiClient<PortfolioSection[]>("/portfolio/sections/reorder", {
      method: "PUT",
      body: JSON.stringify({ ordered_ids: orderedIds }),
    }),
  submitContact: (payload: {
    sender_name: string;
    sender_email: string;
    subject?: string;
    message: string;
    website?: string;
  }) =>
    apiClient<ContactMessage>("/portfolio/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listContactMessages: () => apiClient<ContactMessage[]>("/portfolio/contact"),
  listUsers: () => apiClient<AdminUser[]>("/portfolio/users"),
  createUser: (payload: {
    name: string;
    email: string;
    role: "admin" | "editor" | "author";
    password: string;
  }) =>
    apiClient<AdminUser>("/portfolio/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMetrics: (excludeOwn = false) =>
    apiClient<DashboardMetrics>(
      `/metrics${excludeOwn ? "?exclude_owner=true" : ""}`,
    ),
};
