export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="card p-8 text-center">
      <h3 className="font-semibold text-brand-900 mb-1">{title}</h3>
      <p className="text-sm text-brand-700">{message}</p>
    </div>
  );
}
