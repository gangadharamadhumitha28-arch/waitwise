export default function Status({ loading, error }) {
  if (loading) return <p>Loading…</p>;
  return error ? <p className="error" role="alert">{error}</p> : null;
}
