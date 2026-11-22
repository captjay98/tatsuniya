// Request middleware runs before a server function reads its body (DEPLOY 4.3, SF-C).
import { createMiddleware, createStart } from "@tanstack/react-start";
import { oversizeResponse } from "./server/bodyLimit";

const bodyLimit = createMiddleware({ type: "request" }).server(({ request, next }) => {
  const denied = oversizeResponse(request);
  if (denied) return denied as never;
  return next();
});

export const startInstance = createStart(() => ({ requestMiddleware: [bodyLimit] }));
