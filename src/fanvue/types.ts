// Fanvue platform adapter. Mocked for now; real client to be filled in once
// API access is granted (https://help.fanvue.com/en/articles/11363222).

export interface FanvueInboundMessage {
  characterExternalId: string; // creator account id on Fanvue
  subscriberExternalId: string;
  subscriberHandle?: string;
  text: string;
  receivedAt: Date;
}

export interface FanvueOutboundMessage {
  characterExternalId: string;
  subscriberExternalId: string;
  text: string;
  // Optional media attachment URL (image/video)
  mediaUrl?: string;
  // For paid messages on Fanvue
  priceCents?: number;
}

export interface FanvueSendResult {
  messageId: string;
  deliveredAt: Date;
}

export interface FanvueAdapter {
  send(msg: FanvueOutboundMessage): Promise<FanvueSendResult>;
}

export type FanvueInboundHandler = (msg: FanvueInboundMessage) => Promise<void>;
