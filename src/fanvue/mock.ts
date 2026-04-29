import { randomUUID } from "node:crypto";
import type {
  FanvueAdapter,
  FanvueOutboundMessage,
  FanvueSendResult,
} from "./types.js";

// Stores sent messages in memory so tests / the admin UI can verify delivery.
export class MockFanvueAdapter implements FanvueAdapter {
  public sent: (FanvueOutboundMessage & { messageId: string; deliveredAt: Date })[] = [];

  async send(msg: FanvueOutboundMessage): Promise<FanvueSendResult> {
    const messageId = `mock_msg_${randomUUID()}`;
    const deliveredAt = new Date();
    this.sent.push({ ...msg, messageId, deliveredAt });
    return { messageId, deliveredAt };
  }
}
