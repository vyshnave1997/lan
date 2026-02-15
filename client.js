import net from "net";
import dgram from "dgram";
import readline from "readline";
import chalk from "chalk";
import notifier from "node-notifier";

const TCP_PORT = 5000;
const UDP_PORT = 5555;
const INACTIVE_TIME = 5000;
let lastActivity = Date.now();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Track typing activity
rl.on("line", () => {
  lastActivity = Date.now();
});

console.log(chalk.green("Searching for LAN Chat server..."));

/* ---------------- UDP DISCOVERY ---------------- */
const udpClient = dgram.createSocket("udp4");

udpClient.on("message", (msg, rinfo) => {
  if (msg.toString() === "LAN_CHAT_SERVER") {
    console.log(chalk.green(`Server found at ${rinfo.address}`));
    udpClient.close();
    startTCPConnection(rinfo.address);
  }
});

udpClient.bind(UDP_PORT);

/* ---------------- TCP CONNECTION ---------------- */
function startTCPConnection(ip) {
  const client = net.createConnection({ port: TCP_PORT, host: ip }, () => {
    console.log(chalk.green("\nConnected to server!\n"));
  });

  client.on("data", (data) => {
    const message = data.toString().trim();

    // Default prefix
    const displayMessage = `Message: ${message}`;

    // Colored terminal
    if (message.includes("joined")) {
      console.log(chalk.blue(displayMessage));
    } else if (message.includes("left")) {
      console.log(chalk.red(displayMessage));
    } else {
      console.log(chalk.yellow(displayMessage));
    }

    // Notification only if inactive
    if (Date.now() - lastActivity > INACTIVE_TIME) {
      notifier.notify({
        title: "LAN Chat",
        message: message,
        sound: true
      });
    }
  });

  client.on("error", () => {
    console.log(chalk.red("Connection failed."));
  });

  rl.on("line", (input) => {
    client.write(input + "\n");
  });
}
