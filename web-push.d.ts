declare module "web-push" {
  interface WebPush {
    setVapidDetails(subject: string, publicKey: string, privateKey: string): void;
    sendNotification(
      subscription: unknown,
      payload: string | Buffer,
      options?: unknown
    ): Promise<unknown>;
  }
  const webpush: WebPush;
  export default webpush;
}
