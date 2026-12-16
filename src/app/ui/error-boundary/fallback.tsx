export const Fallback = () => {
  return (
    <div role="alert">
      <h1>Something went wrong</h1>
      <p>Reload the page, the issue may be temporary.</p>
      <button type="button" onClick={() => globalThis.location.reload()}>
        Reload page
      </button>
    </div>
  );
};
