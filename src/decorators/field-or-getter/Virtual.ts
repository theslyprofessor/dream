import Dream from '../../Dream.js'
import { OpenapiSchemaBodyShorthand, OpenapiShorthandPrimitiveTypes } from '../../types/openapi.js'
import { createFieldDecorator } from '../helpers/decoratorAdapter.js'

export default function Virtual(type: OpenapiShorthandPrimitiveTypes | OpenapiSchemaBodyShorthand): any {
  return createFieldDecorator<Dream>((target, key, dreamClass) => {
    if (!dreamClass['globallyInitializingDecorators']) return

    if (!Object.getOwnPropertyDescriptor(dreamClass, 'virtualAttributes')) {
      // This pattern allows `virtualAttributes` on a base STI class and on
      // child STI classes. The new `virtualAttributes` property will be created
      // on the child STI class, but it will include all the `virtualAttributes`
      // already declared on the base STI class.
      dreamClass['virtualAttributes'] = [...dreamClass['virtualAttributes']]
    }
    ;(dreamClass['virtualAttributes'] as VirtualAttributeStatement[]).push({
      property: key,
      type,
    } satisfies VirtualAttributeStatement)
  })
}

export interface VirtualAttributeStatement {
  property: string
  type: OpenapiShorthandPrimitiveTypes | OpenapiSchemaBodyShorthand | undefined
}
