// @ts-nocheck

import { useEffect } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";

import "@shopify/polaris/build/esm/styles.css";
import { authenticate } from "../shopify.server";

/**
 * 🔥 Helper global (reutilizable en pixel o frontend)
 */
export const getAffiliateRef = () => {
  if (typeof window === "undefined") return null;

  return (
    localStorage.getItem("affiliate_ref") ||
    document.cookie
      .split("; ")
      .find((row) => row.startsWith("affiliate_ref="))
      ?.split("=")[1] ||
    null
  );
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  return {
    apiKey: process.env.SHOPIFY_API_KEY || "",
  };
};

export default function App() {
  const { apiKey } = useLoaderData<typeof loader>();

  /**
   * 🔥 TRACKING DE AFILIADO
   * Se ejecuta solo una vez al entrar a la app
   */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");

    if (!ref) return;

    console.log("🟢 Afiliado detectado:", ref);

    // 1. Guardar en localStorage
    localStorage.setItem("affiliate_ref", ref);

    // 2. Guardar en cookie (fallback importante para Pixel)
    document.cookie = `affiliate_ref=${ref}; path=/; max-age=2592000`;

    // 3. Notificar backend (tracking de click)
    fetch("/api/track", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref }),
    }).catch((err) => {
      console.error("Error tracking affiliate click:", err);
    });
  }, []);

  return (
    <AppProvider embedded apiKey={apiKey}>
      {/* NAV SIMPLE */}
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/affiliates">Afiliados</s-link>
        <s-link href="/app/dashboard">Dashboard</s-link>
      </s-app-nav>

      {/* APP ROUTES */}
      <Outlet />
    </AppProvider>
  );
}

/**
 * ❌ Error boundary Shopify
 */
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

/**
 * 🔐 Headers Shopify
 */
export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};