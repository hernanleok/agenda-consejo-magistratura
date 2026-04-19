export function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-100 bg-white/60">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 text-sm text-brand-700">
        <p className="mb-2">
          Este es un sitio <span className="font-semibold">no oficial</span>. La información se toma
          de fuentes públicas del Consejo de la Magistratura de la Nación.
        </p>
        <p className="text-xs text-brand-600">
          Fuentes: {" "}
          <a
            className="underline hover:text-brand-800"
            href="https://consejomagistratura.gov.ar/index.php/category/oodd/"
            target="_blank"
            rel="noopener noreferrer"
          >
            consejomagistratura.gov.ar
          </a>{" "}
          ·{" "}
          <a
            className="underline hover:text-brand-800"
            href="https://www.youtube.com/@CENDDOJ"
            target="_blank"
            rel="noopener noreferrer"
          >
            canal @CENDDOJ
          </a>
        </p>
      </div>
    </footer>
  );
}
