type RequestOptions = { body?: unknown; signal?: AbortSignal };

// RequestError is a response's error.
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

// request sends body as JSON and returns the JSON response, or throws the
// response's error.
export async function request<T>(
  method: "GET" | "POST",
  path: string,
  { body, signal }: RequestOptions = {},
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    throw new RequestError(failure?.error ?? `Request failed (${response.status})`, response.status);
  }
  return response.json();
}

// poll calls load until it returns true or signal aborts, waiting delay
// milliseconds between calls. It reports a failed call to onError and tries
// again after 3 seconds, unless the request itself was wrong.
export async function poll(
  load: () => Promise<boolean>,
  { delay, signal, onError }: { delay: number; signal: AbortSignal; onError: (message: string) => void },
) {
  while (!signal.aborted) {
    let wait = delay;
    try {
      if (await load()) return;
    } catch (error) {
      if (signal.aborted) return;
      onError(error instanceof Error ? error.message : String(error));
      if (error instanceof RequestError && error.status < 500) return;
      wait = 3000;
    }
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}
