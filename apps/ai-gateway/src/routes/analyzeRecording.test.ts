import { afterEach, describe, expect, it } from "vitest";
import { buildAiGatewayServer } from "../server";

describe("analyzeRecording route", () => {
  let server: ReturnType<typeof buildAiGatewayServer> | undefined;

  afterEach(async () => {
    await server?.close();
  });

  it("returns a structured flow draft for raw recording events", async () => {
    server = buildAiGatewayServer();

    const response = await server.inject({
      method: "POST",
      url: "/analyze-recording",
      payload: [
        { type: "open", url: "https://example.test/login" },
        { type: "input", label: "Username", value: "lee" },
      ],
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().steps).toHaveLength(2);
    expect(response.json().steps[0].kind).toBe("open");
  });
});
