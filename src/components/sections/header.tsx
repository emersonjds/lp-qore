import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { accessibleLabels } from "@/config/accessible-labels";
import { headerCopy } from "@/config/home-content";
import { siteConfig } from "@/config/site";
import { GateButton } from "./gate-button";

interface HeaderProps {
  appUrl?: string | null;
}

export const Header = ({ appUrl = siteConfig.appUrl }: HeaderProps) => (
  <header
    id="site-header"
    className="site-header sticky top-0 z-50 border-b border-border bg-background"
  >
    <Container>
      <div className="flex h-14 items-center justify-between gap-2 md:h-16">
        <Link
          href="/"
          aria-label={accessibleLabels.homeLink}
          className="inline-flex min-h-11 items-center rounded-md"
        >
          <Logo />
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {appUrl ? (
            <>
              <a
                href={`${appUrl}/signin`}
                className="inline-flex min-h-11 items-center rounded-md px-3 text-label-md text-foreground hover:text-primary"
              >
                {headerCopy.signIn}
              </a>
              <Button asChild variant="outline" className="px-4">
                <a href={`${appUrl}/signup`} data-cta="header">
                  {headerCopy.signUp}
                </a>
              </Button>
            </>
          ) : (
            <GateButton
              label={headerCopy.requestAccess}
              appUrl={null}
              variant="outline"
              className="px-4"
              cta="header"
            />
          )}
        </div>
      </div>
    </Container>
  </header>
);
