import { register } from "@shopify/web-pixels-extension";

register(({ analytics }) => {
  console.log("🔥 Pixel activo");

  analytics.subscribe("checkout_completed", (event) => {
    console.log("Checkout:", event);
  });
});