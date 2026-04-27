import prisma from "../db.server";

export const loader = async ({ request }: any) => {
  const url = new URL(request.url);
  const ref = url.searchParams.get("ref");

  if (ref) {
    await prisma.click.create({
      data: { ref },
    });
  }

  return null;
};