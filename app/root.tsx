
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { AppProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";

export default function App() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="preconnect" href="https://cdn.shopify.com/" />
        <link
          rel="stylesheet"
          href="https://cdn.shopify.com/static/fonts/inter/v4/styles.css"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <AppProvider i18n={enTranslations}>
          <script
  dangerouslySetInnerHTML={{
    __html: `
      (function() {
        try {
          const params = new URLSearchParams(window.location.search);
          const ref = params.get("ref");
          if (ref) {
            console.log("Afiliado detectado:", ref);
            window.sessionStorage.setItem("affiliate_ref", ref);
          }
        } catch (e) {
          console.error("Tracking error:", e);
        }
      })();
    `,
  }}
/>
          <Outlet />
        </AppProvider>

        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}