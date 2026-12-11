
const express = require("express");
const http = require("http");
const helmet = require("helmet");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(express.json());

const io = new Server(server);

app.get("/", (req, res) => {
  res.send(`
    <h1>FREEZER</h1>
    <p>Сервер FREEZER запущен!</p>
  `);
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", app: "FREEZER" });
});

io.on("connection", (socket) => {
  console.log("New connection:", socket.id);

  socket.on("disconnect", () => {
    console.log("Connection closed:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`FREEZER running on port ${PORT}`);
});
