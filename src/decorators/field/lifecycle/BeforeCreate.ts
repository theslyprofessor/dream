import Dream from '../../../Dream.js'
import { BeforeHookOpts, HookStatement } from '../../../types/lifecycle.js'
import { createFieldDecorator } from '../../helpers/decoratorAdapter.js'
import { blankHooksFactory } from './shared.js'

export default function BeforeCreate<T extends Dream>(opts: BeforeHookOpts<T> = {}): any {
  return createFieldDecorator<T>((target, key) => {
    beforeCreateImplementation(target, key, opts)
  })
}

export function beforeCreateImplementation<T extends Dream>(
  target: T,
  key: string,
  opts: BeforeHookOpts<T> = {}
) {
  const dreamClass: typeof Dream = target.constructor as typeof Dream
  if (!dreamClass['globallyInitializingDecorators']) return

  if (!Object.getOwnPropertyDescriptor(dreamClass, 'hooks'))
    dreamClass['hooks'] = blankHooksFactory(dreamClass)

  const hookStatement: HookStatement = {
    className: dreamClass.sanitizedName,
    method: key,
    type: 'beforeCreate',
    ifChanging: opts.ifChanging,
  }

  dreamClass['addHook']('beforeCreate', hookStatement)
}
