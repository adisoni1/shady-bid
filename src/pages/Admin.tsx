import { listAccessRequests } from "../lib/waitlist";

// Hidden page at /admin. Only shows submissions stored in THIS browser until a backend exists.
export default function Admin() {
  const rows = listAccessRequests();
  return (
    <section className="section">
      <h2>Access requests ({rows.length})</h2>
      <p className="fineprint">Stored in this browser's localStorage. Wire up a backend in src/lib/waitlist.ts.</p>
      <pre className="card admin-pre">{JSON.stringify(rows, null, 2)}</pre>
    </section>
  );
}
