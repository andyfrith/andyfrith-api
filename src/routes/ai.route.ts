/**
 * AI API Routes
 *
 * Defines routes for AI endpoints using Hono + Zod OpenAPI.
 * Handles request validation, response documentation, and error mapping.
 *
 * @module routes/ai
 */
import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { HTTPException } from "hono/http-exception";
import { AIQuerySchema, HealthCheckResponseSchema } from "../schemas";
import { getText, getCacheStats } from "../services/googleai.service";
import { AITextResponseSchema } from "../schemas/ai.schema";

/**
 * Environment bindings type definition
 */
type Bindings = {
  GEMINI_API_KEY: string;
};

/**
 * Create a new Hono app instance with OpenAPI support
 */
const aiApp = new OpenAPIHono<{ Bindings: Bindings }>();

/**
 * Service start time for uptime calculation
 */
const startTime = Date.now();

/**
 * Route definition for GET /health
 * Returns service health status and uptime information
 */
const healthCheckRoute = createRoute({
  method: "get",
  path: "/health",
  tags: ["Health"],
  summary: "Health check",
  description: "Returns the health status of the Andy Frith API service.",
  responses: {
    200: {
      description: "Service is healthy",
      content: {
        "application/json": {
          schema: HealthCheckResponseSchema,
        },
      },
    },
  },
});

/**
 * Route definition for POST /ai/text
 * Returns the text of the response from the AI service.
 */
const textRoute = createRoute({
  method: "post",
  path: "/ai/text",
  tags: ["AI"],
  summary: "Text",
  description: "Returns the text of the AI service.",
  request: {
    body: {
      content: {
        "application/json": {
          schema: AIQuerySchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "AI text data retrieved successfully",
      content: {
        "application/json": {
          schema: AITextResponseSchema,
        },
      },
    },
  },
});

// Register the health check route handler
aiApp.openapi(healthCheckRoute, (c) => {
  const cacheStats = getCacheStats();
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  return c.json(
    {
      status: "healthy" as const,
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      uptime: uptimeSeconds,
    },
    200
  );
});

// Register the text route handler
aiApp.openapi(textRoute, async (c) => {
  const query = c.req.valid("json");

  // In Cloudflare Workers, use c.env; in Bun runtime, use process.env
  const apiKey = c.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new HTTPException(500, {
      message: "Google AI API key not configured",
    });
  }

  try {
    const textData = await getText(query, apiKey);
    return c.json(textData, 200);
  } catch (error) {
    throw error;
  }
});

export { aiApp };
export type { Bindings };
