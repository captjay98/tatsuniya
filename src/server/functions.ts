// The only two network writes of the product (DEPLOY-R7.1). Validation is Zod through .validator().
// Handlers receive the raw input and validate again, so the 400 body is ours ({ error: "invalid", fields }).
import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";
import { handleSubmitMistakeReport, handleSubmitWaitlist, type HandlerResult } from "./handlers";
import { getRuntime } from "./runtime";

// The strict schemas live in ./schemas and run inside the handlers, after the limiter, so the 400 body is ours.
const anyInput = z.unknown();

async function respond(
  fn: typeof handleSubmitWaitlist,
  input: unknown,
): Promise<HandlerResult["body"]> {
  const rt = getRuntime();
  let result: HandlerResult;
  if (!rt) {
    result = { status: 500, body: { error: "server" } };
  } else {
    let key = "unknown"; // a missing key shares one bucket: fail closed, not open
    try {
      key = rt.clientKey(getRequest().headers) ?? key;
    } catch {
      // keep the shared bucket
    }
    result = await fn(rt.target, key, input);
  }
  setResponseStatus(result.status);
  for (const [k, v] of Object.entries(result.headers ?? {})) setResponseHeader(k, v);
  return result.body;
}

export const submitWaitlist = createServerFn({ method: "POST" })
  .validator(anyInput)
  .handler(({ data }) => respond(handleSubmitWaitlist, data));

export const submitMistakeReport = createServerFn({ method: "POST" })
  .validator(anyInput)
  .handler(({ data }) => respond(handleSubmitMistakeReport, data));
