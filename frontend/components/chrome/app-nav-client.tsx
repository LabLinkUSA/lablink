"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cx } from "@/components/ui/cx";
import { AUTH_ENABLED, contactHref } from "@/lib/site-mode";

import styles from "./app-nav.module.css";

// Loaded only for signed-in users so the Supabase client stays out of the public-page bundle.
const NotificationBell = dynamic(() => import("@/components/notification-center").then((m) => m.NotificationBell));
import { activeHref, type NavLink, type NavModel } from "./nav-model";

function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [active, onEscape]);
}

function scrollToHash(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const target = document.querySelector(href);
  if (!target) return;
  event.preventDefault();
  window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
}

export function AppNavClient({ model }: { model: NavModel }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const signedOutHome = isHome && !model.profile;
  const items: NavLink[] = signedOutHome ? model.homeLinks : model.links;
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const accountRoot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);
  useEscape(menuOpen, () => {
    setMenuOpen(false);
    menuButton.current?.focus();
  });
  useEscape(accountOpen, () => {
    setAccountOpen(false);
    accountButton.current?.focus();
  });

  useEffect(() => {
    if (!accountOpen) return;
    const handler = (event: PointerEvent) => {
      if (!accountRoot.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [accountOpen]);

  async function signOut() {
    setSigningOut(true);
    try {
      const { createSupabaseBrowserClient } = await import("@/lib/supabase/browser");
      const { error } = await createSupabaseBrowserClient().auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.replace("/");
    } catch {
      setSigningOut(false);
    }
  }

  const activeLink = activeHref(pathname, items);
  const linkList = items.map((item) => {
    const active = item.href === activeLink;
    const className = cx(styles.navLink, active && styles.navLinkActive);
    const key = `${item.label}-${item.href}`;
    if (item.href.startsWith("#")) {
      return (
        <a key={key} href={item.href} className={className} aria-current={active ? "page" : undefined} onClick={(event) => {
          scrollToHash(event, item.href);
          setMenuOpen(false);
        }}>
          {item.label}
        </a>
      );
    }
    if (item.href.startsWith("mailto:")) {
      return (
        <a key={key} href={item.href} className={className}>
          {item.label}
        </a>
      );
    }
    return (
      <Link key={key} href={item.href} className={className} aria-current={active ? "page" : undefined}>
        {item.label}
      </Link>
    );
  });

  return (
    <header className={cx(styles.nav, isHome && styles.navHome, signedOutHome && styles.navHomeSignedOut)}>
      <Link href={model.brandHref} className={styles.navLogo} aria-label="LabLink home">
        <img src="/lablink-header-logo.png" alt="LabLink" width={600} height={95} fetchPriority="high" className={styles.logoImage} />
      </Link>
      <nav aria-label="Primary" className={styles.navPill}>
        <div className={styles.desktopLinks}>{linkList}</div>
        {model.profile ? (
          <>
            <NotificationBell />
            <div className={styles.account} ref={accountRoot}>
              <button
                ref={accountButton}
                type="button"
                className={styles.avatarButton}
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((open) => !open)}
              >
                {model.profile.initial}
              </button>
              {accountOpen ? (
                <div role="menu" className={styles.accountMenu}>
                  <div className={styles.accountIdentity}>
                    <strong>{model.profile.name}</strong>
                    <span>{model.profile.roleLabel}</span>
                    <span>{model.profile.institution}</span>
                    <span className={styles.accountEmail}>{model.profile.email}</span>
                  </div>
                  <Link role="menuitem" href={model.profile.dashboardHref} className={styles.accountItem}>
                    Dashboard
                  </Link>
                  <button role="menuitem" type="button" className={styles.accountItem} onClick={signOut} disabled={signingOut}>
                    {signingOut ? "Logging out…" : "Log out"}
                  </button>
                </div>
              ) : null}
            </div>
          </>
        ) : AUTH_ENABLED ? (
          <Link href="/auth" className={styles.navSignIn}>
            Sign in
          </Link>
        ) : (
          <a href={contactHref()} className={styles.navSignIn}>
            Contact us
          </a>
        )}
        {items.length > 0 ? (
          <button
            ref={menuButton}
            type="button"
            className={styles.menuButton}
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="app-nav-sheet"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
          </button>
        ) : null}
      </nav>
      {menuOpen ? (
        <div id="app-nav-sheet" className={styles.sheet}>
          {linkList}
        </div>
      ) : null}
    </header>
  );
}
