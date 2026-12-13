/**
 * "/" — Cloudflare redirects this by browser language before it is ever served
 * (see functions/index.ts). This page is the fallback for other hosts / local preview.
 */
export const metadata = { robots: { index: false } };

const script = `(function(){var l="ar";try{var s=localStorage.getItem("preferred-locale");if(s==="ar"||s==="en"){l=s}else if(!/^ar\\b/i.test(navigator.language||"")&&/^en\\b/i.test(navigator.language||"")){l="en"}}catch(e){}location.replace("/"+l+"/")})();`;

export default function RootRedirect() {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta httpEquiv="refresh" content="0; url=/ar/" />
        <link rel="canonical" href="/ar/" />
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body style={{ background: "#f4f4f5", color: "#141416", fontFamily: "system-ui" }}>
        <p style={{ padding: 24 }}>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload: different <html lang/dir> */}
          <a href="/ar/">العربية</a> · <a href="/en/">English</a>
        </p>
      </body>
    </html>
  );
}
