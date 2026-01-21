/**
 * Schema exports for Andy Frith API
 */
import { z } from "@hono/zod-openapi";

export type HealthCheckResponse = z.infer<typeof HealthCheckResponseSchema>;
/**
 * Schema for health check response
 */
export const HealthCheckResponseSchema = z
  .object({
    status: z.enum(["healthy", "degraded", "unhealthy"]).openapi({
      description: "Service health status",
      example: "healthy",
    }),
    timestamp: z.string().datetime().openapi({
      description: "Current timestamp in ISO 8601 format",
      example: "2024-01-15T12:00:00Z",
    }),
    version: z.string().openapi({
      description: "API version",
      example: "1.0.0",
    }),
    uptime: z.number().openapi({
      description: "Service uptime in seconds",
      example: 3600,
    }),
  })
  .openapi("HealthCheckResponse");

// AI API schemas (for OpenAPI documentation)
export { AIQuerySchema, type AIQuery } from "./ai.schema";
