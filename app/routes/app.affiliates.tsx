import { Page, Card, Text, TextField, Button } from "@shopify/polaris";
import {
  useLoaderData,
  Form,
  useActionData,
  type ActionFunctionArgs,
} from "react-router";
import { Prisma } from "@prisma/client";
import prisma from "../db.server";
import { useState } from "react";

export const loader = async () => {
  const affiliates = await prisma.affiliate.findMany();

  const clicks = await prisma.click.groupBy({
    by: ["ref"],
    _count: {
      ref: true,
    },
  });

  return { affiliates, clicks };
};

type ActionData = {
  error?: string;
};

export const action = async ({
  request,
}: ActionFunctionArgs): Promise<ActionData | null> => {
  const formData = await request.formData();

  const code = formData.get("code") as string;
  const commissionRaw = formData.get("commission") as string;

  if (!code || !commissionRaw) {
    return { error: "Todos los campos son obligatorios" };
  }

  const commission = parseFloat(commissionRaw);

  if (isNaN(commission)) {
    return { error: "La comisión debe ser un número válido" };
  }

  try {
    await prisma.affiliate.create({
      data: { code, commission },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: "El código ya existe" };
    }

    return { error: "Error inesperado" };
  }

  return null;
};

export default function Affiliates() {
  const { affiliates, clicks } = useLoaderData<typeof loader>();
  const actionData = useActionData() as ActionData | undefined;

  const [code, setCode] = useState("");
  const [commission, setCommission] = useState("");

  const clickMap = Object.fromEntries(
    clicks.map((c) => [c.ref, c._count.ref ?? 0])
  );

  return (
    <Page title="Afiliados">
      <div style={{ padding: "16px", maxWidth: "400px" }}>
        <Card>
          <Form method="post">
            <TextField
              label="Código"
              value={code}
              onChange={setCode}
              name="code"
              autoComplete="off"
            />

            <TextField
              label="Comisión (%)"
              value={commission}
              onChange={setCommission}
              name="commission"
              type="number"
              autoComplete="off"
            />

            {actionData?.error ? (
              <Text as="p" tone="critical">
                {actionData.error}
              </Text>
            ) : null}

            <div style={{ paddingTop: "10px" }}>
              <Button submit variant="primary">
                Crear afiliado
              </Button>
            </div>
          </Form>
        </Card>
      </div>

      <div style={{ padding: "16px", maxWidth: "400px" }}>
        <Card>
          {affiliates.length === 0 ? (
            <Text as="p">No hay afiliados aún</Text>
          ) : (
            affiliates.map((a) => (
              <Text as="p" key={a.id}>
                {a.code} - {a.commission}% - Clicks: {clickMap[a.code] || 0}
              </Text>
            ))
          )}
        </Card>
      </div>
    </Page>
  );
}