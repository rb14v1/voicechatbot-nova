// app/src/consts.ts
export function getWebSocketUrl() {
  if (process.env.NODE_ENV === "development") {
    return "ws://localhost:3000";
  }
  return "wss://9zp3tsenml.execute-api.us-east-1.amazonaws.com/dev";
}
