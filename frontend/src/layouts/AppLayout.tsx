import { ReactNode } from "react";

import { AppHeader } from "../components/AppHeader";
import { MobilePageShell } from "../components/MobileChrome";
import { Sidebar } from "../components/Sidebar";

export function AppLayout({
  activeNav,
  children,
  headerContent,
  headerOverlap = false,
  subtitle,
  title,
  contentClassName = "",
  mobileChildren
}: {
  activeNav: string;
  children: ReactNode;
  headerContent?: ReactNode;
  headerOverlap?: boolean;
  subtitle?: string;
  title?: string;
  contentClassName?: string;
  mobileChildren?: ReactNode;
}) {
  return (
    <>
      <main className="hidden h-screen overflow-hidden bg-[#fbf8f8] font-sans text-[#100a45] md:flex">
        <Sidebar activeLabel={activeNav} />
        <section className={`h-screen min-w-0 flex-1 overflow-y-auto ${contentClassName}`}>
          {title ? (
            <AppHeader headerContent={headerContent} subtitle={subtitle} title={title} />
          ) : null}
          <div className={headerOverlap ? "relative z-10 -mt-3" : ""}>
            {children}
          </div>
        </section>
      </main>

      {mobileChildren ?? (
        <MobilePageShell>
          {children}
        </MobilePageShell>
      )}
    </>
  );
}
