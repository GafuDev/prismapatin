export default function DashboardPage() {
  try {
    return (
      <section className="panel">
        <h1>Dashboard</h1>
        <p>Protected tenant workspace for operations, content and athlete progress.</p>
      </section>
    );
  } catch {
    return <section className="panel">Dashboard unavailable.</section>;
  }
}
