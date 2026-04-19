export function ErrorState({ message }: { message: string }) {
  return (
    <div className="card p-6 border-red-200 bg-red-50">
      <h3 className="font-semibold text-red-900 mb-1">No pudimos cargar la información</h3>
      <p className="text-sm text-red-700">{message}</p>
      <p className="text-xs text-red-600 mt-2">
        Probá nuevamente en unos minutos. Si el problema persiste, es posible que la fuente haya
        cambiado su estructura.
      </p>
    </div>
  );
}
