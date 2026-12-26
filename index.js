/** Host entry for continuous Trace Insight analysis and its loopback UI RPC. */
import { TraceInsightService } from './src/analysis-service.mjs'
import { normalizeAnalysisSettings } from './src/analysis-policy.mjs'
import { FileHistoryStore } from './src/history-store.mjs'
import { createTraceInsightRpcHandler } from './src/host-rpc.mjs'

export const name = 'trace-insight'
export const inject = ['connection', 'sessionQuery', 'llm']

function initialSettings(config = {}) {
  const provider = typeof config.defaultProvider === 'string' ? config.defaultProvider.trim() : ''
  const model = typeof config.defaultModel === 'string' ? config.defaultModel.trim() : ''
  return normalizeAnalysisSettings({
    defaultRoute: provider && model ? { provider, model } : null,
    auto: {
      ...(typeof config.autoEnabled === 'boolean' ? { enabled: config.autoEnabled } : {}),
      ...(Number.isSafeInteger(config.autoEveryTurns) ? { everyTurns: config.autoEveryTurns } : {}),
      ...(Number.isSafeInteger(config.autoMaxPendingEvents) ? { maxPendingEvents: config.autoMaxPendingEvents } : {}),
      ...(Number.isSafeInteger(config.autoMaxInputChars) ? { maxInputChars: config.autoMaxInputChars } : {}),
      ...(Number.isSafeInteger(config.autoQuietPeriodMs) ? { quietPeriodMs: config.autoQuietPeriodMs } : {}),
    },
  })
}
export function apply(ctx, config = {}) {
  const store = new FileHistoryStore({
    ...(typeof config.dataDir === 'string' && config.dataDir ? { rootDir: config.dataDir } : {}),
    initialSettings: initialSettings(config),
  })
  const service = new TraceInsightService({
    sessionQuery: ctx.sessionQuery,
    llm: ctx.llm,
    store,
    logger: ctx.logger ?? console,
  })
  const handler = createTraceInsightRpcHandler({ sessionQuery: ctx.sessionQuery, service })
  let disposeRpc
  try {
    disposeRpc = ctx.connection.rpc.handle('/trace-insight', async (endpoint, payload, signal, peer) => {
      // Legacy DSH uses the authority option. Newer hosts pass an authenticated Peer instead.
      if (peer !== undefined && peer?.principal?.kind !== 'owner') {
        return { ok: false, error: { code: 'forbidden', message: 'Trace Insight requires the host owner.', details: {} } }
      }
      return handler(endpoint, payload, signal)
    }, { authority: 'loopback' })
  } catch (error) {
    if (error?.message !== 'cannot get property "webServer" without inject') throw error
    throw new Error(
      'Trace Insight: connection is missing webServer. Reinstall the standard .tgz in the active profile and check cordis.patch.yml for overrides of connection.inject.',
      { cause: error },
    )
  }
  ctx.on('session/event', (session, event) => service.observeLiveEvent(session, event))
  ctx.effect(() => async () => {
    service.dispose()
    await disposeRpc()
  }, 'trace-insight: host service')
  service.runInBackground(null, 'startup-recovery', service.start())
}
