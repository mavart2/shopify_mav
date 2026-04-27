import { redirect } from "react-router";
import prisma from "../db.server";

export const loader = async ({ request }: { request: Request }) => {
  const url = new URL(request.url);
  const ref = url.searchParams.get("ref");

  if (ref) {
    await prisma.click.create({
      data: { ref },
    });
  }

  return redirect("https://mavart-dev-store.myshopify.com");
};