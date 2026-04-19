import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Tabs } from "@/components/Tabs";
import { WeekSection } from "@/components/WeekSection";
import { OrdenCard } from "@/components/OrdenCard";
import { VideoCard } from "@/components/VideoCard";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { getOrdenesDelDia } from "@/lib/wordpress";
import { getVideos } from "@/lib/youtube";
import { groupByWeek } from "@/lib/weeks";

// Revalida la página cada 30 minutos (ISR)
export const revalidate = 1800;

async function loadAll() {
  const [ordenesResult, videosResult] = await Promise.allSettled([
    getOrdenesDelDia(),
    getVideos(),
  ]);

  const ordenes =
    ordenesResult.status === "fulfilled"
      ? { ok: true as const, items: ordenesResult.value.items }
      : { ok: false as const, error: extractErrorMessage(ordenesResult.reason) };

  const videos =
    videosResult.status === "fulfilled"
      ? { ok: true as const, items: videosResult.value.items }
      : { ok: false as const, error: extractErrorMessage(videosResult.reason) };

  return { ordenes, videos };
}

function extractErrorMessage(e: unknown): string {
  return e instanceof Error ? e.message : "Error desconocido al obtener los datos.";
}

export default async function Home() {
  const { ordenes, videos } = await loadAll();

  const ordenesGroups = ordenes.ok ? groupByWeek(ordenes.items) : [];
  const videosGroups = videos.ok ? groupByWeek(videos.items) : [];

  return (
    <>
      <Header />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <section className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-900 mb-2">
            Actividad semanal del Consejo
          </h2>
          <p className="text-brand-700 max-w-2xl">
            Consultá los órdenes del día y los videos de las reuniones del Consejo de la
            Magistratura organizados por semana, todo en un solo lugar.
          </p>
        </section>

        <Tabs
          tabs={[
            {
              id: "ordenes",
              label: "Órdenes del día",
              badge: ordenes.ok ? ordenes.items.length : undefined,
              content: (
                <div>
                  {!ordenes.ok ? (
                    <ErrorState message={ordenes.error} />
                  ) : ordenesGroups.length === 0 ? (
                    <EmptyState
                      title="Sin órdenes del día disponibles"
                      message="No encontramos publicaciones en la categoría de órdenes del día. Intentá más tarde."
                    />
                  ) : (
                    ordenesGroups.map((g) => (
                      <WeekSection key={g.key} label={g.label} count={g.items.length}>
                        {g.items.map((it) => (
                          <OrdenCard key={it.id} item={it} />
                        ))}
                      </WeekSection>
                    ))
                  )}
                </div>
              ),
            },
            {
              id: "videos",
              label: "Videos del canal",
              badge: videos.ok ? videos.items.length : undefined,
              content: (
                <div>
                  {!videos.ok ? (
                    <ErrorState message={videos.error} />
                  ) : videosGroups.length === 0 ? (
                    <EmptyState
                      title="Sin videos disponibles"
                      message="No encontramos videos recientes en el canal. Intentá más tarde."
                    />
                  ) : (
                    videosGroups.map((g) => (
                      <WeekSection key={g.key} label={g.label} count={g.items.length}>
                        {g.items.map((it) => (
                          <VideoCard key={it.id} item={it} />
                        ))}
                      </WeekSection>
                    ))
                  )}
                </div>
              ),
            },
          ]}
        />
      </main>
      <Footer />
    </>
  );
}
