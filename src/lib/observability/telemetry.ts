/**
 * OpenTelemetry Tracing & Instrumentation Helper
 * ---------------------------------------------------------------------------
 * Configures W3C traceparent context propagation, OTLP HTTP trace export
 * (when OTEL_EXPORTER_OTLP_ENDPOINT is set), and structured child spans
 * across API handlers, cache calls, DB queries, and external adapters.
 */

import {
  context,
  propagation,
  SpanKind,
  SpanStatusCode,
  trace,
  type Attributes,
  type Span,
  type TextMapGetter,
} from "@opentelemetry/api";

const TRACER_NAME = "nyayshakti-app";

const globalOtel = globalThis as unknown as {
  __nyayOtelStarted?: boolean;
};

export async function initOpenTelemetry(): Promise<void> {
  if (globalOtel.__nyayOtelStarted) return;
  globalOtel.__nyayOtelStarted = true;

  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim();
  if (!endpoint) {
    // Tracer API still produces valid active spans & traceIds in-process via Next.js/API
    return;
  }

  try {
    const [{ NodeSDK }, { OTLPTraceExporter }, { resourceFromAttributes }] =
      await Promise.all([
        import("@opentelemetry/sdk-node"),
        import("@opentelemetry/exporter-trace-otlp-http"),
        import("@opentelemetry/resources"),
      ]);

    const exporter = new OTLPTraceExporter({
      url: endpoint.endsWith("/v1/traces")
        ? endpoint
        : `${endpoint.replace(/\/$/, "")}/v1/traces`,
    });

    const sdk = new NodeSDK({
      resource: resourceFromAttributes({
        "service.name": "nyayshakti",
        "service.version": "1.0.0",
        "deployment.environment": process.env.NODE_ENV || "development",
      }),
      traceExporter: exporter,
    });

    sdk.start();
  } catch {
    // Non-fatal: keep running with Noop/API tracer if OTLP exporter fails to initialize
  }
}

export function getTracer() {
  return trace.getTracer(TRACER_NAME, "1.0.0");
}

const headersGetter: TextMapGetter<Headers> = {
  keys(carrier) {
    return Array.from(carrier.keys());
  },
  get(carrier, key) {
    return carrier.get(key) ?? undefined;
  },
};

/**
 * Executes an async operation inside an OpenTelemetry span, recording
 * duration, attributes, and exceptions automatically.
 */
export async function withSpan<T>(
  name: string,
  attributes: Attributes,
  fn: (span: Span) => Promise<T>,
  options?: { kind?: SpanKind; parentHeaders?: Headers }
): Promise<T> {
  const tracer = getTracer();
  const parentCtx = options?.parentHeaders
    ? propagation.extract(context.active(), options.parentHeaders, headersGetter)
    : context.active();

  return context.with(parentCtx, () =>
    tracer.startActiveSpan(
      name,
      {
        kind: options?.kind ?? SpanKind.INTERNAL,
        attributes,
      },
      async (span) => {
        try {
          const result = await fn(span);
          span.setStatus({ code: SpanStatusCode.OK });
          return result;
        } catch (err) {
          span.recordException(
            err instanceof Error ? err : new Error(String(err))
          );
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: err instanceof Error ? err.message : String(err),
          });
          throw err;
        } finally {
          span.end();
        }
      }
    )
  );
}

export function getActiveTraceMetadata(): { traceId?: string; spanId?: string } {
  const span = trace.getActiveSpan();
  if (!span) return {};
  const ctx = span.spanContext();
  return {
    traceId: ctx.traceId,
    spanId: ctx.spanId,
  };
}
