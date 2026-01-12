import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 3001 });

type Client = {
  socket: WebSocket;
  nickname: string;
};

const clients = new Set<Client>();

wss.on("connection", (ws) => {
  const client: Client = {
    socket: ws,
    nickname: "익명",
  };

  clients.add(client);

  ws.on("message", (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (msg.type === "join") {
      client.nickname = msg.nickname;
      broadcast(`${client.nickname} 입장`);
    }

    if (msg.type === "chat") {
      broadcast(`${client.nickname}: ${msg.text}`);
    }
  });

  ws.on("close", () => {
    clients.delete(client);
    broadcast(`${client.nickname} 퇴장`);
  });
});

function broadcast(message: string) {
  for (const c of clients) {
    c.socket.send(
      JSON.stringify({
        type: "chat",
        text: message,
      })
    );
  }
}

console.log("✅ WebSocket server running on port 3001");