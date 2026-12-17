import { useEffect, useState } from "react";
import { Bookmark, LoaderCircle, LogIn } from "lucide-react";

import { listSavedCharts, SavedChart } from "./api/savedChartClient";
import { useAuth } from "./auth/AuthContext";
import { AuthModal } from "./components/AuthModal";
import { AppLayout } from "./layouts/AppLayout";

export default function SavedChartsPage() {
  const { isAuthenticated, token } = useAuth();
  const [charts, setCharts] = useState<SavedChart[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setCharts([]);
      return;
    }

    setIsLoading(true);
    setError("");
    listSavedCharts(token)
      .then(setCharts)
      .catch((caughtError) => {
        setError(caughtError instanceof Error ? caughtError.message : "Could not load saved charts.");
      })
      .finally(() => setIsLoading(false));
  }, [isAuthenticated, token]);

  return (
    <AppLayout
      activeNav="Saved Charts"
      headerOverlap
      subtitle="Return to charts you have saved"
      title="Saved Charts"
    >
      <div className="px-5 pb-6 lg:px-6">
        {!isAuthenticated ? (
          <section className="rounded-lg border border-[#ded9e4] bg-white p-5 shadow-[0_6px_18px_rgba(52,38,75,0.1)]">
            <div className="flex items-center gap-3">
              <LogIn aria-hidden="true" className="h-5 w-5 text-[#3510cb]" />
              <h2 className="text-xl font-extrabold">Login to view saved charts</h2>
            </div>
            <button
              className="mt-4 min-h-10 rounded-md bg-[#3510cb] px-4 font-extrabold text-white"
              type="button"
              onClick={() => setIsAuthOpen(true)}
            >
              Login
            </button>
          </section>
        ) : (
          <section className="rounded-lg border border-[#ded9e4] bg-white p-5 shadow-[0_6px_18px_rgba(52,38,75,0.1)]">
            <div className="mb-4 flex items-center gap-3">
              <Bookmark aria-hidden="true" className="h-5 w-5 text-[#3510cb]" />
              <h2 className="text-xl font-extrabold">Your Saved Charts</h2>
              {isLoading ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : null}
            </div>

            {error ? <div className="text-sm font-semibold text-[#b42318]">{error}</div> : null}

            <div className="grid gap-3">
              {charts.map((chart) => (
                <article
                  className="rounded-lg border border-[#ded9e4] bg-[#fbf8fb] p-4"
                  key={chart.id}
                >
                  <h3 className="text-lg font-extrabold">{chart.title}</h3>
                  <div className="mt-1 text-sm font-semibold text-[#51486a]">
                    {chart.person_name || "Unnamed chart"} · {chart.location.name}
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#726884]">
                    Saved {new Date(chart.created_at).toLocaleString()}
                  </div>
                </article>
              ))}
            </div>

            {!isLoading && charts.length === 0 ? (
              <div className="text-sm font-semibold text-[#51486a]">
                No saved charts yet.
              </div>
            ) : null}
          </section>
        )}
      </div>

      {isAuthOpen ? <AuthModal onClose={() => setIsAuthOpen(false)} /> : null}
    </AppLayout>
  );
}
