import Dream from '../../Dream.js'
import { createMethodDecorator } from '../helpers/decoratorAdapter.js'

export default function Validate(): any {
  return createMethodDecorator<Dream>((target, key, dreamClass) => {
    if (!dreamClass['globallyInitializingDecorators']) return

    if (!Object.getOwnPropertyDescriptor(dreamClass, 'customValidations')) {
      // This pattern allows `customValidations` on a base STI class and on
      // child STI classes. The new `customValidations` property will be created
      // on the child STI class, but it will include all the `customValidations`
      // already declared on the base STI class.
      dreamClass['customValidations'] = [...dreamClass['customValidations']]
    }
    ;(dreamClass['customValidations'] as string[]).push(key)
  })
}
