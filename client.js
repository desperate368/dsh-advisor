/**
 * DSH Advisor client half: a Settings page plus a composer model-menu entry.
 *
 * The Host half exposes a small authenticated same-origin JSON API at /__dsh-advisor.
 * The client is intentionally dependency-free apart from React, which the Web module
 * loader provides to every client plugin.
 */
window.__ModuleLoader__.load({
  id: 'dsh-advisor',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useState } = React
    const NS = 'dshAdvisor'
    const BASE = '/__dsh-advisor'

    const zh = {
      nav: '顾问',
      title: '顾问功能',
      introTip: '让另一个模型担任顾问，审阅主模型的工作并给出建议。',
      defaultsNote: '以下是所有会话的默认值（未单独设置的会话沿用）。每个会话的开关、顾问模型、介入方式与审阅间隔，请在输入框的模型菜单 → 顾问 中单独设置，互不影响。',
      sessionOnly: '仅本会话生效',
      enable: '顾问',
      enableTip: '顾问按会话单独开关。',
      mode: '顾问介入方式',
      modeTip: '选择顾问什么时候查看主模型的工作。',
      modeTool: '主模型按需调用',
      modeProactive: '定期审阅',
      modeBoth: '按需调用 + 定期审阅',
      interval: '审阅间隔',
      intervalTip: '主模型每走这么多步，顾问审阅一次。',
      steps: '步',
      model: '顾问模型',
      modelTip: '默认使用主会话当前模型。',
      mainModel: '主模型',
      mainOpen: '主模型（',
      mainClose: '）',
      effort: '推理等级',
      effortTip: '顾问一次审阅可用的推理强度。',
      noEfforts: '无可选推理等级',
      loading: '加载中…',
      saving: '保存中…',
      failed: '保存失败：',
      retry: '重试',
      loadFailed: '加载失败：',
      menu: '顾问',
      menuOff: '关闭',
      pickAdvisor: '选择顾问',
      none: '无',
      searchModels: '搜索模型',
    }
    const en = {
      nav: 'Advisor',
      title: 'Advisor',
      introTip: 'Let another model serve as advisor, review the main model\'s work and return advice.',
      defaultsNote: 'These are defaults for all sessions (sessions without an override use them). Turn the advisor on, pick its model, and change its mode or interval per session in the composer model menu → Advisor; sessions never affect one another.',
      sessionOnly: 'Applies to this session only',
      enable: 'Advisor',
      enableTip: 'The advisor is switched on per session.',
      mode: 'Intervention',
      modeTip: 'Choose when the advisor looks at the main model\'s work.',
      modeTool: 'On demand by the main model',
      modeProactive: 'Periodic review',
      modeBoth: 'On demand + periodic review',
      interval: 'Review interval',
      intervalTip: 'The advisor reviews once every this many main-model steps.',
      steps: 'steps',
      model: 'Advisor model',
      modelTip: 'Defaults to the current main-session model.',
      mainModel: 'Main model',
      mainOpen: 'Main model (',
      mainClose: ')',
      effort: 'Reasoning level',
      effortTip: 'How much reasoning the advisor may spend on one review.',
      noEfforts: 'No selectable reasoning levels',
      loading: 'Loading…',
      saving: 'Saving…',
      failed: 'Save failed: ',
      retry: 'Retry',
      loadFailed: 'Failed to load: ',
      menu: 'Advisor',
      menuOff: 'Off',
      pickAdvisor: 'Choose advisor',
      none: 'None',
      searchModels: 'Search models',
    }

    const CSS = `
.dsh-advisor-settings{max-width:720px;padding:8px 0 32px;color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.55}
.dsh-advisor-settings h2{margin:0 0 16px;font-size:20px;font-weight:600;letter-spacing:-.01em;display:flex;align-items:center;gap:4px}
.dsh-advisor-card{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:0 20px;margin:0 0 14px}
.dsh-advisor-row{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:56px;padding:10px 0;border-top:1px solid var(--dsw-alias-border-l1);box-sizing:border-box}
.dsh-advisor-row:first-child{border-top:0}
.dsh-advisor-label{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:14px;white-space:nowrap}
.dsh-advisor-control{flex:none;display:flex;align-items:center;gap:8px}
.dsh-advisor-select,.dsh-advisor-number{height:34px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:0 10px;font:inherit;font-size:13px;box-sizing:border-box}
.dsh-advisor-select{min-width:150px;max-width:330px}
.dsh-advisor-number{width:74px}
.dsh-advisor-settings button:focus-visible,.dsh-advisor-settings select:focus-visible,.dsh-advisor-settings input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-advisor-dim{opacity:.5}
.dsh-advisor-steps{color:var(--dsw-alias-label-secondary);font-size:13px}
.dsh-advisor-switch{width:42px;height:24px;border:0;border-radius:999px;padding:2px;background:var(--dsw-alias-state-idle-primary,#9aa1ad);cursor:pointer;flex:none;box-sizing:border-box;transition:background .15s}
.dsh-advisor-switch.is-on{background:var(--dsw-alias-brand-primary)}
.dsh-advisor-switch:disabled{cursor:default;opacity:.6}
.dsh-advisor-thumb{display:block;width:20px;height:20px;border-radius:50%;background:var(--dsw-alias-bg-base,#fff);transition:transform .15s;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.dsh-advisor-switch.is-on .dsh-advisor-thumb{transform:translateX(18px)}
.dsh-advisor-status{margin:-4px 2px 12px;font-size:12px;color:var(--dsw-alias-label-secondary);min-height:0}
.dsh-advisor-error{color:var(--dsw-alias-state-error-primary)}
.dsh-advisor-loading{color:var(--dsw-alias-label-secondary);font-size:13px;margin:0}
.dsh-advisor-note{margin:-8px 0 14px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.55;max-width:640px}
.dsh-advisor-info{position:relative;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:none;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));cursor:help;border-radius:50%}
.dsh-advisor-info:hover{color:var(--dsw-alias-label-secondary)}
.dsh-advisor-info:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-advisor-info-bubble{position:absolute;top:calc(100% + 6px);left:-6px;z-index:60;display:block;width:max-content;max-width:250px;padding:7px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font-size:12px;font-weight:400;line-height:1.5;letter-spacing:0;white-space:normal;text-align:left;box-shadow:0 6px 20px rgba(0,0,0,.12);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .12s ease}
.dsh-advisor-info:hover .dsh-advisor-info-bubble,.dsh-advisor-info:focus-visible .dsh-advisor-info-bubble{opacity:1;visibility:visible}
.dsh-advisor-menu-option{display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;text-align:left;cursor:pointer;box-sizing:border-box}
.dsh-advisor-menu-option:hover{background:var(--dsw-alias-bg-layer-2)}
.dsh-advisor-menu-option:disabled{opacity:.55;cursor:default}
.dsh-advisor-menu-option>span:first-child{white-space:nowrap;flex:none}
.dsh-advisor-menu-spacer{flex:1}
.dsh-advisor-menu-state{flex:none;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:330px}
.dsh-advisor-menu-chevron{color:var(--dsw-alias-label-secondary);font-size:16px}
.dsh-advisor-pane{width:100%;min-width:340px;box-sizing:border-box;padding:4px 0 2px}
/* The model menu's detail pane is normally 240px wide; widen only while our picker is shown. */
[data-model-menu]:has(.dsh-advisor-pane){width:min(340px,calc(100vw - 24px))}
.dsh-advisor-pane-title{margin:0 8px 6px;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-advisor-pane-scope{margin:-2px 8px 6px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dsh-advisor-search{display:block;width:calc(100% - 16px);margin:0 8px 6px;height:32px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:0 10px;font:inherit;font-size:12px}
.dsh-advisor-picklist{max-height:204px;overflow-y:auto;padding:0 0 2px;scrollbar-width:thin}
.dsh-advisor-pickgroup{margin:6px 8px 2px;font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary);font-weight:500}
.dsh-advisor-pick{display:flex;align-items:center;gap:8px;box-sizing:border-box;width:100%;min-height:32px;padding:4px 8px;border:0;border-radius:var(--dsw-radius-md,8px);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer}
.dsh-advisor-pick:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.dsh-advisor-pick:disabled{opacity:.55;cursor:default}
.dsh-advisor-pick.is-selected{font-weight:500}
.dsh-advisor-pick-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-advisor-pick-check{flex:none;display:inline-flex;color:var(--dsw-alias-label-primary)}
.dsh-advisor-pane-efforts{padding:2px 8px 0;border-top:1px solid var(--dsw-alias-border-l1);margin-top:4px}
.dsh-advisor-pane-subhead{font-size:13px;font-weight:600;padding:6px 0 2px}
.dsh-advisor-efforts{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 4px}
.dsh-advisor-effort{height:28px;padding:0 10px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.dsh-advisor-effort:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-advisor-effort.is-selected{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);font-weight:600}
.dsh-advisor-effort:disabled{opacity:.55;cursor:default}
.dsh-advisor-pane button:focus-visible,.dsh-advisor-pane input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dsh-advisor-pane-status{margin:4px 8px 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dsh-advisor-pane-options{margin-top:6px;padding:6px 8px 0;border-top:1px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:4px}
.dsh-advisor-pane-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:32px}
.dsh-advisor-pane-label{font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dsh-advisor-pane-select{min-width:0;max-width:210px;height:30px;font-size:12px}
.dsh-advisor-muted{color:var(--dsw-alias-label-secondary);font-size:12px}
`

    async function requestJson(path, init) {
      const options = init ? { ...init } : {}
      options.credentials = 'same-origin'
      const headers = { Accept: 'application/json', ...(options.headers || {}) }
      if (options.body && !headers['Content-Type'] && !headers['content-type']) headers['Content-Type'] = 'application/json'
      options.headers = headers
      const response = await fetch(BASE + path, options)
      let data = null
      try { data = await response.json() } catch { /* handled below */ }
      if (!response.ok || !data || data.ok === false) {
        throw new Error(data && data.error ? data.error : `HTTP ${response.status}`)
      }
      return data
    }

    /**
     * With a sessionId, reads and saves that session's advisor settings. Without one, reads and
     * saves the profile-level defaults used by sessions that have no override of their own.
     */
    function useAdvisorData(sessionId) {
      const [snapshot, setSnapshot] = useState(null)
      const [providers, setProviders] = useState([])
      const [error, setError] = useState('')
      const [saving, setSaving] = useState(false)
      const scope = typeof sessionId === 'string' && sessionId ? sessionId : ''
      const settingsPath = scope ? '/settings?sessionId=' + encodeURIComponent(scope) : '/settings'

      const reload = useCallback(async () => {
        try {
          const [settings, catalogue] = await Promise.all([
            requestJson(settingsPath),
            requestJson('/models'),
          ])
          setSnapshot(settings)
          setProviders(catalogue.providers || [])
          setError('')
        } catch (err) {
          setError(String(err && err.message ? err.message : err))
        }
      }, [settingsPath])

      useEffect(() => {
        setSnapshot(null)
        void reload()
      }, [reload])

      const save = useCallback(async (patch) => {
        setSaving(true)
        setError('')
        try {
          const payload = scope ? { sessionId: scope, patch } : patch
          const result = await requestJson('/settings', { method: 'POST', body: JSON.stringify(payload) })
          setSnapshot(previous => previous ? { ...previous, ...result } : result)
          try {
            const fresh = await requestJson(settingsPath)
            setSnapshot(fresh)
          } catch { /* the accepted response is enough for this render */ }
        } catch (err) {
          setError(String(err && err.message ? err.message : err))
        } finally {
          setSaving(false)
        }
      }, [scope, settingsPath])

      return { snapshot, providers, error, saving, reload, save }
    }

    function useEfforts(reference) {
      const key = reference ? reference.provider + '/' + reference.model : ''
      const [result, setResult] = useState({ loading: false, efforts: [] })
      useEffect(() => {
        if (!reference) { setResult({ loading: false, efforts: [] }); return undefined }
        let dead = false
        setResult({ loading: true, efforts: [] })
        requestJson('/efforts?provider=' + encodeURIComponent(reference.provider) + '&model=' + encodeURIComponent(reference.model))
          .then(data => { if (!dead) setResult({ loading: false, efforts: Array.isArray(data.efforts) ? data.efforts : [] }) })
          .catch(() => { if (!dead) setResult({ loading: false, efforts: [] }) })
        return () => { dead = true }
      }, [key])
      return result
    }

    function modelFromKey(key) {
      if (typeof key !== 'string') return null
      const slash = key.indexOf('/')
      if (slash <= 0 || slash === key.length - 1) return null
      return { provider: key.slice(0, slash), model: key.slice(slash + 1) }
    }

    function displayName(providers, provider, model) {
      for (const group of providers || []) {
        if (group.id !== provider) continue
        for (const item of group.models || []) {
          if (item.id === model) return item.name || item.id
        }
      }
      return model || ''
    }

    /** The active main-model selection as exposed by the session's modelSelection projection. */
    function mainFromProjection(projection) {
      if (!projection) return null
      const selection = projection.next || projection.lastUsed
      if (!selection || !selection.provider || !selection.model) return null
      return { provider: selection.provider, model: selection.model }
    }

    function mainLabel(name, t) {
      return name ? t('mainOpen') + name + t('mainClose') : t('mainModel')
    }

    function Switch({ checked, onChange, disabled, label }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked,
        'aria-label': label,
        disabled,
        className: 'dsh-advisor-switch' + (checked ? ' is-on' : ''),
        onClick: () => onChange(!checked),
      }, h('span', { className: 'dsh-advisor-thumb' }))
    }

    /** Classic circled question mark; the explanation appears only on hover/focus. */
    function InfoTip({ text }) {
      if (!text) return null
      return h('span', {
        className: 'dsh-advisor-info',
        tabIndex: 0,
        role: 'note',
        'aria-label': text,
      },
      h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', 'aria-hidden': true, focusable: 'false' },
        h('circle', { cx: 8, cy: 8, r: 6.4, fill: 'none', stroke: 'currentColor', strokeWidth: 1.25 }),
        h('path', { d: 'M6.2 6.15a1.9 1.9 0 1 1 2.62 1.78c-.5.22-.82.6-.82 1.12v.25', fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' }),
        h('circle', { cx: 8, cy: 11.45, r: 0.75, fill: 'currentColor' })),
      h('span', { className: 'dsh-advisor-info-bubble', role: 'tooltip' }, text))
    }

    function NumberField({ value, onCommit, disabled }) {
      const [text, setText] = useState(String(value))
      useEffect(() => { setText(String(value)) }, [value])
      const commit = () => {
        const n = Number(text)
        if (Number.isInteger(n) && n >= 1 && n <= 1000) {
          if (n !== value) onCommit(n)
        } else {
          setText(String(value))
        }
      }
      return h('input', {
        className: 'dsh-advisor-number',
        type: 'number',
        min: 1,
        max: 1000,
        value: text,
        disabled,
        onChange: event => setText(event.target.value),
        onBlur: commit,
        onKeyDown: event => { if (event.key === 'Enter') event.currentTarget.blur() },
      })
    }

    function effortChoices(efforts, current) {
      const list = Array.isArray(efforts.efforts) ? efforts.efforts.slice() : []
      if (current && !list.some(e => e.id === current)) list.unshift({ id: current, name: current })
      return list
    }

    function AdvisorSettingsEditor({ data, t }) {
      const { snapshot, providers, saving, error, save } = data
      const [draft, setDraft] = useState({ ...snapshot.config })
      useEffect(() => { setDraft({ ...snapshot.config }) }, [snapshot.config])

      const advisorReference = modelFromKey(draft.advisorModel) || snapshot.defaultModel || null
      const efforts = useEfforts(advisorReference)

      const commit = patch => {
        setDraft(previous => ({ ...previous, ...patch }))
        void save(patch)
      }
      const locked = saving
      const modeIsPeriodic = draft.mode === 'proactive' || draft.mode === 'both'
      const allModelValues = useMemo(() => {
        const values = new Set()
        for (const group of providers) for (const model of group.models) values.add(group.id + '/' + model.id)
        return values
      }, [providers])

      const modelOptions = [
        h('option', { key: '__main', value: '' }, t('mainModel')),
      ]
      if (draft.advisorModel && !allModelValues.has(draft.advisorModel)) {
        modelOptions.push(h('option', { key: '__current', value: draft.advisorModel }, draft.advisorModel))
      }
      for (const group of providers) {
        modelOptions.push(h('optgroup', { key: group.id, label: group.name || group.id },
          group.models.map(model => h('option', { key: model.id, value: group.id + '/' + model.id },
            model.name || model.id))))
      }

      const modeOptions = [
        h('option', { key: 'tool', value: 'tool' }, t('modeTool')),
        h('option', { key: 'proactive', value: 'proactive' }, t('modeProactive')),
      ]
      if (draft.mode === 'both') modeOptions.push(h('option', { key: 'both', value: 'both' }, t('modeBoth')))

      const effortList = effortChoices(efforts, draft.reasoningEffort)

      return h('div', { className: 'dsh-advisor-settings' },
        h('style', null, CSS),
        h('h2', null, t('title'), h(InfoTip, { text: t('introTip') })),
        h('p', { className: 'dsh-advisor-note' }, t('defaultsNote')),
        h('div', { className: 'dsh-advisor-card' },
          h('div', { className: 'dsh-advisor-row' },
            h('div', { className: 'dsh-advisor-label' }, t('mode'), h(InfoTip, { text: t('modeTip') })),
            h('div', { className: 'dsh-advisor-control' },
              h('select', {
                className: 'dsh-advisor-select',
                'aria-label': t('mode'),
                value: draft.mode,
                disabled: locked,
                onChange: event => commit({ mode: event.target.value }),
              }, modeOptions))),
          modeIsPeriodic ? h('div', { className: 'dsh-advisor-row' },
            h('div', { className: 'dsh-advisor-label' }, t('interval'), h(InfoTip, { text: t('intervalTip') })),
            h('div', { className: 'dsh-advisor-control' },
              h(NumberField, { value: draft.reviewEverySteps, disabled: locked, onCommit: n => commit({ reviewEverySteps: n }) }),
              h('span', { className: 'dsh-advisor-steps' }, t('steps')))) : null),
        h('div', { className: 'dsh-advisor-card' },
          h('div', { className: 'dsh-advisor-row' },
            h('div', { className: 'dsh-advisor-label' }, t('model'), h(InfoTip, { text: t('modelTip') })),
            h('div', { className: 'dsh-advisor-control' },
              h('select', {
                className: 'dsh-advisor-select',
                'aria-label': t('model'),
                value: draft.advisorModel || '',
                disabled: locked,
                onChange: event => commit({ advisorModel: event.target.value || null }),
              }, modelOptions))),
          h('div', { className: 'dsh-advisor-row' },
            h('div', { className: 'dsh-advisor-label' }, t('effort'), h(InfoTip, { text: t('effortTip') })),
            h('div', { className: 'dsh-advisor-control' },
              effortList.length > 0
                ? h('select', {
                  className: 'dsh-advisor-select',
                  'aria-label': t('effort'),
                  value: draft.reasoningEffort || '',
                  disabled: locked,
                  onChange: event => commit({ reasoningEffort: event.target.value }),
                }, effortList.map(e => h('option', { key: e.id, value: e.id }, e.name || e.id)))
                : h('span', { className: 'dsh-advisor-muted' }, t('noEfforts'))))),
        (error || saving) ? h('div', { className: 'dsh-advisor-status' + (error ? ' dsh-advisor-error' : ''), role: 'status' },
          error ? t('failed') + error : t('saving')) : null,
      )
    }

    function AdvisorSettingsPage({ t }) {
      const data = useAdvisorData()
      if (!data.snapshot) {
        return h('div', { className: 'dsh-advisor-settings' },
          h('style', null, CSS),
          h('h2', null, t('title')),
          h('p', { className: data.error ? 'dsh-advisor-error' : 'dsh-advisor-loading' },
            data.error ? t('loadFailed') + data.error : t('loading')),
          data.error ? h('button', { type: 'button', onClick: () => { void data.reload() } }, t('retry')) : null)
      }
      return h(AdvisorSettingsEditor, { data, t })
    }

    function AdvisorMenuOption(props) {
      const t = props.t || props.advisorT
      const data = useAdvisorData(props.sessionId)
      const origin = props.useSessions
        ? props.useSessions(state => state.byId[props.sessionId] && state.byId[props.sessionId].origin)
        : undefined
      const projection = props.useProjection ? props.useProjection('modelSelection') : undefined
      if (origin === 'subagent' || origin === 'side') return null
      if (!data.snapshot) return null
      const config = data.snapshot.config
      const mainSel = mainFromProjection(projection)
      let state
      if (!config.enabled) state = t('menuOff')
      else if (config.advisorModel) {
        const ref = modelFromKey(config.advisorModel)
        state = ref ? displayName(data.providers, ref.provider, ref.model) : config.advisorModel
      } else {
        const name = mainSel ? displayName(data.providers, mainSel.provider, mainSel.model) : ''
        state = mainLabel(name, t)
      }
      return h(React.Fragment, null,
        h('style', null, CSS),
        h('button', {
          type: 'button',
          role: 'menuitem',
          className: 'dsh-advisor-menu-option',
          'data-model-menu-pane': 'advisor',
          disabled: props.locked === true,
          onClick: () => props.openPane({ key: 'advisor', title: t('pickAdvisor') }),
        },
        h('span', null, t('menu')),
        h('span', { className: 'dsh-advisor-menu-spacer' }),
        h('span', { className: 'dsh-advisor-menu-state' }, state),
        h('span', { className: 'dsh-advisor-menu-chevron', 'aria-hidden': true }, '›')))
    }

    function CheckIcon() {
      return h('span', { className: 'dsh-advisor-pick-check', 'aria-hidden': true },
        h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', focusable: 'false' },
          h('path', { d: 'M3.2 8.4l3 3 6.6-6.8', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' })))
    }

    function AdvisorPaneContent({ data, mainSel, t }) {
      const { snapshot, providers, saving, error, save } = data
      const [draft, setDraft] = useState({ ...snapshot.config })
      useEffect(() => { setDraft({ ...snapshot.config }) }, [snapshot.config])
      const [query, setQuery] = useState('')

      const enabled = draft.enabled === true
      const fallbackMain = mainSel || snapshot.defaultModel || null
      const reference = modelFromKey(draft.advisorModel) || fallbackMain
      const efforts = useEfforts(reference)

      const commit = patch => {
        setDraft(previous => ({ ...previous, ...patch }))
        void save(patch)
      }

      const totalModels = useMemo(() => providers.reduce((sum, group) => sum + group.models.length, 0), [providers])
      const showSearch = totalModels > 8
      const needle = query.trim().toLowerCase()
      const groups = useMemo(() => providers.map(group => ({
        ...group,
        models: needle
          ? group.models.filter(model => (model.name || model.id).toLowerCase().includes(needle)
            || model.id.toLowerCase().includes(needle)
            || (group.name || group.id).toLowerCase().includes(needle))
          : group.models,
      })).filter(group => group.models.length > 0), [providers, needle])

      const effortList = effortChoices(efforts, draft.reasoningEffort)

      const pick = (key, label, selected, onClick) => h('button', {
        key,
        type: 'button',
        className: 'dsh-advisor-pick' + (selected ? ' is-selected' : ''),
        'aria-checked': selected,
        role: 'menuitemradio',
        disabled: saving,
        onClick,
      }, h('span', { className: 'dsh-advisor-pick-label' }, label), selected ? h(CheckIcon) : null)

      return h('div', { className: 'dsh-advisor-pane' },
        h('style', null, CSS),
        h('div', { className: 'dsh-advisor-pane-title' }, t('pickAdvisor')),
        h('div', { className: 'dsh-advisor-pane-scope' }, t('sessionOnly')),
        showSearch ? h('input', {
          className: 'dsh-advisor-search',
          type: 'search',
          value: query,
          placeholder: t('searchModels'),
          'aria-label': t('searchModels'),
          autoFocus: true,
          onChange: event => setQuery(event.target.value),
        }) : null,
        h('div', { className: 'dsh-advisor-picklist', role: 'group', 'aria-label': t('pickAdvisor') },
          !needle ? pick('__none', t('none'), !enabled, () => commit({ enabled: false })) : null,
          !needle ? pick('__main', t('mainModel'), enabled && !draft.advisorModel, () => commit({ enabled: true, advisorModel: null })) : null,
          groups.map(group => [
            h('div', { key: 'group:' + group.id, className: 'dsh-advisor-pickgroup' }, group.name || group.id),
            ...group.models.map(model => pick(group.id + '/' + model.id,
              model.name || model.id,
              enabled && draft.advisorModel === group.id + '/' + model.id,
              () => commit({ enabled: true, advisorModel: group.id + '/' + model.id }))),
          ])),
        enabled ? h('div', { className: 'dsh-advisor-pane-efforts' },
          h('div', { className: 'dsh-advisor-pane-subhead' }, t('effort')),
          h('div', { className: 'dsh-advisor-efforts' },
            effortList.map(e => h('button', {
              key: e.id,
              type: 'button',
              className: 'dsh-advisor-effort' + (draft.reasoningEffort === e.id ? ' is-selected' : ''),
              'aria-pressed': draft.reasoningEffort === e.id,
              disabled: saving,
              onClick: () => commit({ reasoningEffort: e.id }),
            }, e.name || e.id)))) : null,
        enabled ? h('div', { className: 'dsh-advisor-pane-options' },
          h('div', { className: 'dsh-advisor-pane-row' },
            h('span', { className: 'dsh-advisor-pane-label' }, t('mode')),
            h('select', {
              className: 'dsh-advisor-select dsh-advisor-pane-select',
              'aria-label': t('mode'),
              value: draft.mode,
              disabled: saving,
              onChange: event => commit({ mode: event.target.value }),
            }, [
              h('option', { key: 'tool', value: 'tool' }, t('modeTool')),
              h('option', { key: 'proactive', value: 'proactive' }, t('modeProactive')),
            ].concat(draft.mode === 'both' ? [h('option', { key: 'both', value: 'both' }, t('modeBoth'))] : []))),
          (draft.mode === 'proactive' || draft.mode === 'both')
            ? h('div', { className: 'dsh-advisor-pane-row' },
              h('span', { className: 'dsh-advisor-pane-label' }, t('interval')),
              h('span', { className: 'dsh-advisor-steps' },
                h(NumberField, { value: draft.reviewEverySteps, disabled: saving, onCommit: n => commit({ reviewEverySteps: n }) }),
                ' ', t('steps')))
            : null) : null,
        (error || saving) ? h('div', { className: 'dsh-advisor-pane-status' + (error ? ' dsh-advisor-error' : ''), role: 'status' },
          error ? t('failed') + error : t('saving')) : null,
      )
    }

    function AdvisorMenuPane(props) {
      const t = props.t || props.advisorT
      const data = useAdvisorData(props.sessionId)
      const projection = props.useProjection ? props.useProjection('modelSelection') : undefined
      if (!data.snapshot) {
        return h('div', { className: 'dsh-advisor-pane' },
          h('style', null, CSS),
          h('p', { className: data.error ? 'dsh-advisor-error' : 'dsh-advisor-muted' },
            data.error ? t('loadFailed') + data.error : t('loading')))
      }
      return h(AdvisorPaneContent, { data, mainSel: mainFromProjection(projection), t })
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        // The locale registry rejects a duplicate namespace. Keep the disposer on window so a
        // hot-reloaded module instance can tidy up the dictionaries it installed last time
        // before registering the current ones.
        try {
          if (typeof window !== 'undefined' && typeof window.__dshAdvisorLocaleDispose === 'function') {
            window.__dshAdvisorLocaleDispose()
            window.__dshAdvisorLocaleDispose = undefined
          }
        } catch { /* an old disposer is idempotent; ignore */ }
        try {
          const disposeLocale = ctx.locale.register(NS, { zh, en })
          if (typeof window !== 'undefined') window.__dshAdvisorLocaleDispose = disposeLocale
          ctx.effect(() => disposeLocale, 'advisor: locale dictionaries')
        } catch { /* namespace owned by an older load that had no disposer; reload the page once */ }
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'advisor',
          order: 25,
          label: () => ctx.locale.bind(NS)('nav'),
          locale: NS,
        }, function DshAdvisorSettings(props) {
          return h(AdvisorSettingsPage, { ...props, t: props.t || t })
        }))
        ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
          name: 'conversation.input.model.options',
          id: 'advisor',
          order: 40,
          locale: NS,
        }, function DshAdvisorMenuOption(props) {
          return h(AdvisorMenuOption, { ...props, t: props.t || t })
        }))
        ctx.slots.inject('conversation.input.model.pane', () => ctx.slots.register({
          name: 'conversation.input.model.pane',
          key: 'advisor',
          locale: NS,
        }, function DshAdvisorMenuPane(props) {
          return h(AdvisorMenuPane, { ...props, t: props.t || t })
        }))
      },
    }
  },
})
