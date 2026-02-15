import net from "net";
import dgram from "dgram";
import chalk from "chalk";

const TCP_PORT = 5000;
const UDP_PORT = 5555;
const clients = [];

/* ---------------- TCP CHAT SERVER ---------------- */
const server = net.createServer((socket) => {
  socket.write("Enter your username: ");

  socket.once("data", (data) => {
    socket.username = data.toString().trim();
    clients.push(socket);

    console.log(chalk.green(`${socket.username} joined`));
    broadcast(`${socket.username} joined the chat`, socket);

    socket.on("data", (message) => {
      const msg = message.toString().trim();
      if (!msg) return;

      console.log(chalk.yellow(`${socket.username}: ${msg}`));

      broadcast(`${socket.username}: ${msg}`, socket);
    });

    socket.on("end", () => {
      clients.splice(clients.indexOf(socket), 1);
      console.log(chalk.red(`${socket.username} left`));
      broadcast(`${socket.username} left the chat`, socket);
    });
  });
});

function broadcast(message, sender) {
  clients.forEach(client => {
    if (client !== sender) {
      client.write(message + "\n");
    }
  });
}

server.listen(TCP_PORT, "0.0.0.0", () => {
  console.log(chalk.green(`LAN Chat Server running on port ${TCP_PORT}`));
});

/* ---------------- UDP DISCOVERY ---------------- */
const udpServer = dgram.createSocket("udp4");

udpServer.bind(() => {
  udpServer.setBroadcast(true);

  setInterval(() => {
    const message = Buffer.from("LAN_CHAT_SERVER");
    udpServer.send(message, 0, message.length, UDP_PORT, "255.255.255.255");
  }, 2000);
});
