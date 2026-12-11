export default function HomePage() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#f5f8fc",
      color: "#10243e",
      fontFamily: "Arial, sans-serif"
    }}>
      <header style={{
        padding: "24px 7%",
        background: "#08264b",
        color: "white"
      }}>
        <h2>PNG CONNECT</h2>
        <p>Papua New Guinea Business Number Leasing</p>
      </header>

      <section style={{
        padding: "90px 8%",
        textAlign: "center"
      }}>
        <h1>Connect Your Business to PNG</h1>
        <p>
          Discover authorised business numbers
          available for long-term leasing.
        </p>
        <p>
          Find a number that helps your business
          establish a professional presence.
        </p>
        <a href="/login" style={{
          display: "inline-block",
          padding: "14px 28px",
          background: "#087bca",
          color: "white",
          textDecoration: "none",
          borderRadius: "8px",
          marginTop: "20px"
        }}>
          Customer Login
        </a>
      </section>

      <footer style={{
        textAlign: "center",
        padding: "25px",
        color: "#52657b"
      }}>
        © 2026 PNG CONNECT. All rights reserved.
        <p>Leasing does not transfer legal ownership.</p>
      </footer>
    </main>
  );
}
