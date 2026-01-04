import Dream from '../../../Dream.js'
import { HookStatement } from '../../../types/lifecycle.js'
import { createFieldDecorator } from '../../helpers/decoratorAdapter.js'
import { blankHooksFactory } from './shared.js'

export default function BeforeDestroy(): any {
  return createFieldDecorator<Dream>((target, key) => {
    beforeDestroyImplementation(target, key)
  })
}

export function beforeDestroyImplementation(target: Dream, key: string) {
  const dreamClass: typeof Dream = target.constructor as typeof Dream
  if (!dreamClass['globallyInitializingDecorators']) return

  if (!Object.getOwnPropertyDescriptor(dreamClass, 'hooks'))
    dreamClass['hooks'] = blankHooksFactory(dreamClass)

  const hookStatement: HookStatement = {
    className: dreamClass.sanitizedName,
    method: key,
    type: 'beforeDestroy',
  }

  dreamClass['addHook']('beforeDestroy', hookStatement)
}
