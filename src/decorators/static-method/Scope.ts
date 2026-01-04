import Dream from '../../Dream.js'
import { createStaticMethodDecorator } from '../helpers/decoratorAdapter.js'

export default function Scope(
  opts: {
    default?: boolean
  } = {}
): any {
  return createStaticMethodDecorator((dreamClass, key) => {
    scopeImplementation(dreamClass, key, opts)
  })
}

export function scopeImplementation(t: typeof Dream, key: string, opts: { default?: boolean } = {}) {
  const branch = opts.default ? 'default' : 'named'
  if (!Object.getOwnPropertyDescriptor(t, 'scopes'))
    t['scopes'] = {
      default: [...(t['scopes']?.default || [])] as ScopeStatement[],
      named: [...(t['scopes']?.named || [])] as ScopeStatement[],
    }

  const alreadyApplied = !!t['scopes'][branch].find(scope => scope.method === key)

  if (!alreadyApplied) {
    ;(t['scopes'][branch] as ScopeStatement[]).push({
      method: key,
      default: opts.default || false,
    })
  }
}

export interface ScopeStatement {
  method: string
  default: boolean
}
