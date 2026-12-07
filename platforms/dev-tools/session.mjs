// Platform-independent, session-only developer controls. Hosts own the UI.
export function createDevSession(host, enabled, definitions = []) {
  const flags = new Map(definitions.map(({ id, initial }) => [id, Boolean(initial)]));
  const consoleLines = [],
    requests = [],
    cleanup = [];
  function append(list, line) {
    list.unshift(line.slice(0, 180));
    if (list.length > 60) list.pop();
  }
  function wrap(owner, key, make) {
    const original = owner?.[key];
    if (typeof original !== 'function') return;
    const wrapped = make(original);
    try {
      owner[key] = wrapped;
      cleanup.push(() => {
        if (owner[key] === wrapped) owner[key] = original;
      });
    } catch {
      /* Some native hosts expose read-only diagnostics. */
    }
  }
  function record(method, url, status, start) {
    const path = String(url ?? '')
      .split(/[?#]/)[0]
      .replace(/^https?:\/\/[^/]+/, '');
    append(requests, `${method || 'GET'} ${path} · ${status} · ${Date.now() - start}ms`);
  }
  if (enabled) {
    for (const level of ['log', 'info', 'warn', 'error'])
      wrap(
        host.console,
        level,
        (original) =>
          function (...args) {
            const message = args
              .map((arg) =>
                typeof arg === 'object'
                  ? arg instanceof Error
                    ? arg.message
                    : '[对象]'
                  : String(arg),
              )
              .join(' ');
            append(consoleLines, `${level} · ${message}`);
            return original.apply(this, args);
          },
      );
    wrap(
      host,
      'fetch',
      (original) =>
        async function (input, options) {
          const start = Date.now(),
            url = input?.url ?? input,
            method = options?.method ?? input?.method;
          try {
            const response = await original.call(this, input, options);
            record(method, url, response.status, start);
            return response;
          } catch (error) {
            record(method, url, '失败', start);
            throw error;
          }
        },
    );
    wrap(
      host.wx,
      'request',
      (original) =>
        function (options) {
          const start = Date.now();
          return original.call(this, {
            ...options,
            complete(result) {
              record(options.method, options.url, result?.statusCode ?? '失败', start);
              options.complete?.call(this, result);
            },
          });
        },
    );
  }
  return {
    enabled,
    definitions,
    get: (id) => !!enabled && flags.get(id) === true,
    toggle(id) {
      if (enabled && flags.has(id)) flags.set(id, !flags.get(id));
    },
    consoleLines,
    requests,
    dispose() {
      for (const restore of cleanup.splice(0).reverse()) restore();
    },
  };
}

// Canvas hosts provide their existing menu primitives. All pages share the same
// flag state and diagnostics, with no DOM dependency on native channels.
export function drawDevPages(session, screen, page, ui) {
  if (!session.enabled) return;
  if (screen === 'dev') {
    ui.header('开发调试', '开关仅在本次运行生效。', 'pause');
    const controls = [
      ...session.definitions.map(({ id, label }) => [
        label + '  ·  ' + (session.get(id) ? '开' : '关'),
        () => {
          session.toggle(id);
          ui.refresh();
        },
      ]),
      ...(ui.actions ?? []),
      ['控制台', ui.go('console')],
      ['接口请求', ui.go('requests')],
    ];
    controls
      .slice(page * 6, page * 6 + 6)
      .forEach(([label, fn], i) => ui.row(label, 152 + i * 58, fn));
    if (controls.length > 6) ui.nav(page, Math.ceil(controls.length / 6), ui.setPage);
    return;
  }
  const logs = screen === 'console' ? session.consoleLines : session.requests;
  ui.header(screen === 'console' ? '控制台' : '接口请求', '最近记录在前', 'dev');
  logs.slice(page * 6, page * 6 + 6).forEach((line, i) => ui.line(line, 140 + i * 53));
  if (!logs.length) ui.tip('暂无记录', 180);
  ui.row('刷新', 490, ui.refresh);
  ui.nav(page, Math.ceil(logs.length / 6), ui.setPage);
}
