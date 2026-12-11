import { ReactNode } from "react";

import { AppHeader } from "../components/AppHeader";
import { Sidebar } from "../components/Sidebar";

export function AppLayout({
  activeNav,
  children,
  headerOverlap = false,
  subtitle,
  title,
  contentClassName = "",
  mobileChildren
}: {
  activeNav: string;
  children: ReactNode;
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
          {title ? <AppHeader subtitle={subtitle} title={title} /> : null}
          <div className={headerOverlap ? "relative z-10 -mt-5" : ""}>
            {children}
          </div>
        </section>
      </main>

      {mobileChildren ?? (
        <main className="min-h-screen bg-[#fbf8fb] font-sans text-[#100a45] md:hidden">
          {children}
        </main>
      )}
    </>
  );
}
