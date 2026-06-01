export function LoadingState({ message = 'Loading services…' }: { message?: string }) {
  return (
    <div className="state-panel" role="status" aria-live="polite">
      <p className="state-panel__message">{message}</p>
    </div>
  );
}
