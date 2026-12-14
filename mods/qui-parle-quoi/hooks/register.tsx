import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const { theme, problems } = makeColors({
  label: 'Brume',
  roles: { accent: '#7fa6d6', danger: '#e07a70', success: '#7fc08f', warning: '#d9a85b', pro: '#a99bd6' },
  light: {
    roles: { accent: '#1f4a78', danger: '#8f241b', success: '#1f5c36', warning: '#6e4a00', pro: '#4a3880' },
    gray: {
      anchors: {
        'surface-0': '#b2bbc5',
        'surface-1': '#bcc4ce',
        'surface-2': '#c4ccd4',
        'text-primary': '#10161d',
        'text-secondary': '#1f2933',
        'text-muted': '#2f3a47',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#000000',
        'surface-1': '#0b0c0d',
        'surface-2': '#14161a',
        'surface-3': '#1a1d21',
        'text-primary': '#e6ebf1',
        'text-secondary': '#c3cad3',
        'text-muted': '#9aa4b0',
      },
    },
  },
})

// Bulles. Clair : pastels bleutés, texte foncé. Sombre : sur noir, texte adouci.
theme.inputs.light = { ...theme.inputs.light, 'bg-user-message': '#7f93aa', 'text-user-message': '#0c121a', 'bg-assistant-message': '#bec6ce', 'text-assistant-message': '#141a21' }
theme.inputs.dark = { ...theme.inputs.dark, 'bg-user-message': '#2d3f55', 'text-user-message': '#e1e8f0', 'bg-assistant-message': '#1a1d21', 'text-assistant-message': '#d6dbe0' }

const bubble = { radius: 14, paddingX: 16, paddingY: 12 } as const

const LOOK: ThemeSetArgs = {
  colors: theme,
  style: {
    Text: { fontSize: 16, lineHeight: 26 },
    UserMessage: { ...bubble, backgroundColor: 'bg-user-message', color: 'text-user-message' },
    AssistantMessage: { ...bubble, backgroundColor: 'bg-assistant-message', color: 'text-assistant-message' },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
      if (unpainted !== undefined) {
        $.ui.log(unpainted)
      }
      const set = await $.theme.set(LOOK)
      if (set.isDrawn) {
        $.ui.toast('Thème Brume : un client le dessine (isDrawn: true).')
      } else {
        $.ui.toast('Thème Brume non dessiné : ' + set.reason)
        $.ui.status('Thème Brume non dessiné : ' + set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
    }
    return next(e)
  })

  // Messages de Daniel : alignés à droite.
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    if (e.props.origin.kind !== 'composer' && e.props.origin.kind !== 'bridge') {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" alignSelf="flex-end" alignItems="flex-end">
        {await next(e)}
      </Box>
    )
  })

  // Réponses de Claude : alignées à gauche.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const { Box } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" alignSelf="flex-start" alignItems="flex-start">
        {await next(e)}
      </Box>
    )
  })
}
