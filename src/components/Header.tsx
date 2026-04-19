export function Header() {
  return (
    <header className="border-b border-brand-100 bg-white/70 backdrop-blur sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white font-bold shadow-sm">
            CM
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-semibold text-brand-900 leading-tight">
              Agenda Consejo de la Magistratura
            </h1>
            <p className="text-xs text-brand-600 leading-tight">
              Órdenes del día y videos organizados por semana · Sitio no oficial
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
