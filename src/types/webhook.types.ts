export type WebhookEvent = {
  type: "payment.succeeded" | "payment.failed" | "payment.refunded";
  paymentIntentId: string;
  orderId?: string;
  amount?: number;
  failureReason?: string;
  failureCode?: string;
  timestamp: Date;
};

export type WebhookHandlerResult = {
  success: boolean;
  message: string;
  orderId?: string;
};
