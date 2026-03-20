import Fastify from "fastify";

import { analyzeRecordingRoute } from "./routes/analyzeRecording";

export function buildAiGatewayServer() {
  const server = Fastify();
  server.register(analyzeRecordingRoute);
  return server;
}
