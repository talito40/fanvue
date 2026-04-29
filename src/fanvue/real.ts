import type {
  FanvueAdapter,
  FanvueOutboundMessage,
  FanvueSendResult,
} from "./types.js";

// Skeleton. Replace endpoint paths with the real ones from
// https://api.fanvue.com/docs/welcome before flipping FANVUE_MODE=real.
export class RealFanvueAdapter implements FanvueAdapter {
  constructor(
    private opts: {
      apiKey: string;
      baseUrl: string;
      fetchFn?: typeof fetch;
    },
  ) {}

  async send(msg: FanvueOutboundMessage): Promise<FanvueSendResult> {
    const f = this.opts.fetchFn ?? fetch;
    const res = await f(`${this.opts.baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.opts.apiKey}`,
      },
      body: JSON.stringify({
        creator_id: msg.characterExternalId,
        subscriber_id: msg.subscriberExternalId,
        text: msg.text,
        media_url: msg.mediaUrl,
        price_cents: msg.priceCents,
      }),
    });
    if (!res.ok) {
      throw new Error(`Fanvue send failed: ${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as { id: string; delivered_at: string };
    return { messageId: json.id, deliveredAt: new Date(json.delivered_at) };
  }
}
