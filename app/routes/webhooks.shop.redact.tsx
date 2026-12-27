/**
 * Mandatory compliance webhook — shop/redact
 *
 * Shopify sends this 48 hours after a shop uninstalls your app,
 * requesting deletion of all shop data.
 *
 * Required for all public Shopify apps.
 * See: https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  // Read the webhook id before consuming the request so we can log a
  // correlation id without touching the payload.
  const webhookId = request.headers.get("X-Shopify-Webhook-Id") ?? "unknown";
  const { topic, shop } = await authenticate.webhook(request);

  // Never log the payload. Log only topic, shop and a request id.
  console.log(`[Compliance] ${topic} shop=${shop} requestId=${webhookId}`);

  // Delete all data associated with this shop.
  // Note: app/uninstalled already handles immediate cleanup.
  // This is the final confirmation — delete anything remaining.
  try {
    await db.tierRule.deleteMany({ where: { shop } });
    await db.appSettings.deleteMany({ where: { shop } });
    await db.session.deleteMany({ where: { shop } });
    console.log(`[Compliance] All data redacted for shop: ${shop}`);
  } catch (error) {
    // Log but don't throw — Shopify expects a 200 response regardless
    console.error(`[Compliance] Error during shop redact for ${shop}:`, error);
  }

  return new Response(null, { status: 200 });
};
