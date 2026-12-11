import { Menu } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { Logo } from "@/components/ui/logo";
import { accessibleLabels } from "@/config/accessible-labels";
import { headerCopy } from "@/config/home-content";
import { headerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { AuthButton } from "@/components/auth/auth-button";

interface HeaderProps {
  appUrl?: string | null;
}

const NAV_LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-md px-3 text-label-md text-snow-muted transition-colors hover:text-snow";

export const Header = ({ appUrl = siteConfig.appUrl }: HeaderProps) => (
  <header
    id="site-header"
    data-tone="dark"
    className="site-header sticky top-0 z-50 h-16 border-b border-ink-line bg-ink-950/80 text-snow backdrop-blur-md"
  >
    <Container className="flex h-full items-center justify-between gap-3">
      <Link
        href="/"
        aria-label={accessibleLabels.homeLink}
        className="inline-flex min-h-11 items-center rounded-md"
      >
        <Logo variant="inverse" />
      </Link>
      <nav aria-label={accessibleLabels.mainNavigation} className="hidden md:block">
        <ul className="flex items-center gap-1">
          {headerNav.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={NAV_LINK_CLASS}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-1 md:gap-2">
        {appUrl && (
          <AuthButton
            intent="signin"
            href={`${appUrl}/signin`}
            cta="header-signin"
            className={`${NAV_LINK_CLASS} hidden text-snow md:inline-flex`}
          >
            {headerCopy.signIn}
          </AuthButton>
        )}
        <AuthButton
          cta="header"
          className="h-11 rounded-lg bg-luz px-4 font-semibold text-ink-950 hover:bg-luz hover:shadow-glow"
        >
          {headerCopy.trialShort}
        </AuthButton>
        <details className="md:hidden">
          <summary className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-md text-snow [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden="true" className="size-5" />
            <span className="sr-only">{headerCopy.menu}</span>
          </summary>
          <nav className="absolute inset-x-0 top-16 border-b border-ink-line bg-ink-950 px-5 pt-2 pb-6">
            <ul className="flex flex-col">
              {headerNav.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={`${NAV_LINK_CLASS} w-full text-body-md`}>
                    {link.label}
                  </a>
                </li>
              ))}
              {appUrl && (
                <li>
                  <AuthButton
                    intent="signin"
                    href={`${appUrl}/signin`}
                    cta="menu-signin"
                    className={`${NAV_LINK_CLASS} w-full text-body-md text-snow`}
                  >
                    {headerCopy.signIn}
                  </AuthButton>
                </li>
              )}
            </ul>
          </nav>
        </details>
      </div>
    </Container>
    <ScrollProgress />
  </header>
);
