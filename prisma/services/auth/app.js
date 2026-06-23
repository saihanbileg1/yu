import express from "express";
import {router as registerRouter} from "./routes/register.js";
import {router as notificationsRouter} from "../notifications/routes/notifications.js";
import {router as postsRouter} from "../posts/routes/posts.js";
import {router as usersRouter} from "../users/routes/users.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({status: "ok", service: "auth"});
});

app.use("/api/v1/auth", registerRouter);
app.use("/api/v1/posts", postsRouter);
app.use("/api/v1/users", usersRouter);
app.use("/api/v1/notifications", notificationsRouter);

const port = Number.parseInt(process.env.PORT || "3001", 10);

app.listen(port, () => {
  console.log(`Auth server listening on port ${port}`);
});
