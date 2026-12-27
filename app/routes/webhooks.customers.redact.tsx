/**
 * Mandatory compliance webhook — customers/redact
 *
 * Shopify sends this 10 days after a customer requests deletion (GDPR right to erasure).
 * You must delete or anonymise all personal data stored for that customer.
 *
 * Required for all public Shopify apps.
 * See: https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  // Read the webhook id before consuming the request so we can log a
  // correlation id without touching the (customer-PII-bearing) payload.
  const webhookId = request.headers.get("X-Shopify-Webhook-Id") ?? "unknown";
  const { topic, shop } = await authenticate.webhook(request);

  // Never log the payload — it contains customer PII. Log only topic, shop
  // and a request id for correlation.
  console.log(`[Compliance] ${topic} shop=${shop} requestId=${webhookId}`);

  // This app stores NO personal customer data directly.
  // TierRule and TierLevel only store shop-level pricing configuration.
  // Sessions store only access tokens (shop-level, not customer-level).
  // Therefore, there is no customer-specific data to redact.

  // If you add customer-specific data in future, delete/anonymise it here.

  return new Response(null, { status: 200 });
};
