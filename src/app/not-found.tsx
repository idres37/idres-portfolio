/** Global 404 (paths outside /ar and /en). Locale 404s: app/[locale]/lost. */
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          background: "#f4f4f5",
          color: "#141416",
          fontFamily: "system-ui, sans-serif",
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          margin: 0,
          textAlign: "center",
        }}
      >
        <main>
          <p style={{ fontSize: 64, margin: 0, color: "#141416" }}>404</p>
          <p>هذه الصفحة خارج الكادر · This page is out of frame</p>
          <p>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload: different <html lang/dir> */}
            <a href="/ar/" style={{ color: "#141416" }}>العربية</a> · <a href="/en/" style={{ color: "#141416" }}>English</a>
          </p>
        </main>
      </body>
    </html>
  );
}
