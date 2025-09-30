import { FastifyInstance } from "fastify";
import { usersSeed as users } from "../data.js";

export async function usersRoutes(app: FastifyInstance) {
  app.get("/users", async (_req, reply) => {
    return reply.send(users);
  });
}
