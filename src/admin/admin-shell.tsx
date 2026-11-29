"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const adminNavigation = [
  { href: "/admin", label: "Visão executiva", group: "Cockpit Executivo", icon: "grid" },
  { href: "/admin/planning", label: "Planejamento comercial", group: "Cockpit Executivo", icon: "target" },
  { href: "/admin/growth", label: "Growth & Funil", group: "Cockpit Executivo", icon: "trending" },

  { href: "/admin/products", label: "Gestão de produtos", group: "Catálogo & Inteligência", icon: "box" },
  { href: "/admin/product-intelligence", label: "Product Intelligence", group: "Catálogo & Inteligência", icon: "sparkles" },
  { href: "/admin/taxonomy", label: "Categorias e tags", group: "Catálogo & Inteligência", icon: "tag" },
  { href: "/admin/marketplaces", label: "Marketplaces", group: "Catálogo & Inteligência", icon: "store" },

  { href: "/admin/campaigns", label: "Campanhas & Sazonalidade", group: "Comercial & Marketing", icon: "calendar" },
  { href: "/admin/marketing", label: "Marketing Intelligence", group: "Comercial & Marketing", icon: "megaphone" },
  { href: "/admin/financial", label: "Financeiro & Comissões", group: "Comercial & Marketing", icon: "dollar" },
  { href: "/admin/analytics", label: "Analytics", group: "Comercial & Marketing", icon: "chart" },

  { href: "/admin/skills", label: "Especialistas & Skills GBIG", group: "Operação & Governança", icon: "cpu" },
  { href: "/admin/settings", label: "Configurações operacionais", group: "Operação & Governança", icon: "settings" },
] as const;

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    chart: <><path d="M4 19V9"/><path d="M10 19V5"/><path d="M16 19v-7"/><path d="M22 19H2"/></>,
    box: <><path d="m4 7 8-4 8 4-8 4-8-4Z"/><path d="M4 7v10l8 4 8-4V7"/><path d="M12 11v10"/></>,
    tag: <><path d="M20 13 13 20a2 2 0 0 1-3 0l-6-6a2 2 0 0 1 0-3l7-7h7a2 2 0 0 1 2 2v7Z"/><circle cx="15" cy="8" r="1"/></>,
    store: <><path d="M4 10v10h16V10"/><path d="M3 4h18l-2 6H5L3 4Z"/><path d="M9 20v-6h6v6"/></>,
    target: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    trending: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    sparkles: <><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/></>,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    megaphone: <><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></>,
    dollar: <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    cpu: <><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
  };
  return <svg aria-hidden="true" className="admin-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function isAdminRouteActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavigation({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return <nav className="admin-sidebar-nav" aria-label="Administração">{adminNavigation.map((item, index) => { const heading = index === 0 || item.group !== adminNavigation[index - 1].group; return <div className="admin-nav-entry" key={item.href}>{heading && <p className="admin-nav-group">{item.group}</p>}<Link href={item.href} aria-current={isAdminRouteActive(pathname, item.href) ? "page" : undefined} onClick={onNavigate}><Icon name={item.icon}/><span>{item.label}</span></Link></div>; })}</nav>;
}

function pageTitle(pathname: string) {
  return adminNavigation.find((item) => isAdminRouteActive(pathname, item.href))?.label ?? "Administração";
}

export function AdminShell({ children, signOutAction }: { children: React.ReactNode; signOutAction: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    sidebar.current?.querySelector<HTMLAnchorElement>(".admin-sidebar-nav a")?.focus();
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return <div className={`admin-frame${open ? " nav-open" : ""}`}><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><aside ref={sidebar} className="admin-sidebar" id="admin-navigation"><div className="admin-brand"><Link href="/admin" aria-label="Garimora Admin, visão geral">Garimora<span>.</span></Link><small>Cockpit administrativo</small></div><AdminNavigation pathname={pathname} onNavigate={() => setOpen(false)}/><div className="admin-sidebar-footer"><span className="admin-protected"><i aria-hidden="true"/>Área protegida</span><form action={signOutAction}><button className="admin-logout" type="submit">Sair</button></form></div></aside>{open && <button className="admin-nav-scrim" aria-label="Fechar navegação" onClick={() => { setOpen(false); trigger.current?.focus(); }}/>}<div className="admin-workspace"><header className="admin-topbar"><button ref={trigger} className="admin-menu-button" type="button" aria-expanded={open} aria-controls="admin-navigation" onClick={() => setOpen((value) => !value)}><span aria-hidden="true">☰</span><span className="sr-only">Menu administrativo</span></button><div><p>Área protegida</p><h1>{pageTitle(pathname)}</h1></div><span className="admin-context">Garimora Admin</span></header><main className="admin-main" id="conteudo">{children}</main></div></div>;
}
