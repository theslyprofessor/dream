import Dream from '../../../Dream.js'
import { AfterHookOpts, HookStatement } from '../../../types/lifecycle.js'
import { createFieldDecorator } from '../../helpers/decoratorAdapter.js'
import { blankHooksFactory } from './shared.js'

export default function AfterCreate<T extends Dream>(opts: AfterHookOpts<T> = {}): any {
  return createFieldDecorator<T>((target, key) => {
    afterCreateImplementation(target, key, opts)
  })
}

export function afterCreateImplementation<T extends Dream>(
  target: T,
  key: string,
  opts: AfterHookOpts<T> = {}
) {
  const dreamClass: typeof Dream = target.constructor as typeof Dream
  if (!dreamClass['globallyInitializingDecorators']) return

  if (!Object.getOwnPropertyDescriptor(dreamClass, 'hooks'))
    dreamClass['hooks'] = blankHooksFactory(dreamClass)

  const hookStatement: HookStatement = {
    className: dreamClass.sanitizedName,
    method: key,
    type: 'afterCreate',
    ifChanged: opts.ifChanged,
  }

  dreamClass['addHook']('afterCreate', hookStatement)
}
