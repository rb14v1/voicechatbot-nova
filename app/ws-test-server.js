// ws-test-server.js (ESM)
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 3000 });
console.log("Test WS server listening on ws://localhost:3000/");

wss.on("connection", (ws, req) => {
  console.log("client connected", req.socket.remoteAddress);

  ws.on("message", (m) => {
    console.log("recv:", m.toString());
    try {
      const parsed = JSON.parse(m.toString());
      ws.send(JSON.stringify({ echo: parsed }));
    } catch {
      ws.send("echo:" + m.toString());
    }
  });

  ws.on("close", (code, reason) => {
    console.log("client closed", code, reason && reason.toString());
  });

  ws.on("error", (err) => {
    console.error("ws error", err && err.message);
  });
});
