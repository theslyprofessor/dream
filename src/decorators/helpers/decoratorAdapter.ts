/**
 * Decorator Adapter - Enables compatibility with both Legacy (TypeScript) and TC39 (Bun) decorators
 *
 * Problem: Legacy decorators provide `context.addInitializer(fn)` but TC39 decorators don't.
 * TC39 field decorators instead return an initializer function that runs during field assignment.
 *
 * Solution: Detect runtime and use the appropriate pattern.
 *
 * @see https://github.com/tc39/proposal-decorators
 */

import Dream from '../../Dream.js'
import { DecoratorContext } from '../DecoratorContextType.js'

/**
 * Runtime detection - Bun uses TC39 decorators, Node/tsx uses legacy TypeScript decorators.
 * We check for the presence of the Bun global to determine which standard to use.
 */
const isBunRuntime = typeof globalThis !== 'undefined' && 'Bun' in globalThis

/**
 * TC39 decorator context type - differs from legacy TypeScript decorators.
 * In TC39, field decorators don't have addInitializer - they return an initializer function instead.
 */
export interface TC39FieldDecoratorContext {
  kind: 'field'
  name: string | symbol
  static: boolean
  private: boolean
  access: {
    has: (object: object) => boolean
    get: (object: object) => unknown
    set: (object: object, value: unknown) => void
  }
  metadata: DecoratorMetadata
}

/**
 * Type for the implementation function that decorators pass.
 * This function contains the actual decorator logic.
 */
export type DecoratorImplementation<T extends Dream = Dream> = (
  target: T,
  propertyKey: string,
  dreamClass: typeof Dream
) => void

/**
 * Creates a field decorator that works with both Legacy and TC39 standards.
 *
 * Usage:
 * ```ts
 * export default function MyDecorator(opts: MyOpts = {}): any {
 *   return createFieldDecorator<MyDream>((target, key, dreamClass) => {
 *     // Your decorator implementation here
 *     myDecoratorImplementation(target, key, opts)
 *   })
 * }
 * ```
 *
 * @param implementation - The function containing your decorator logic
 * @returns A decorator function compatible with both standards
 */
export function createFieldDecorator<T extends Dream = Dream>(
  implementation: DecoratorImplementation<T>
): any {
  if (isBunRuntime) {
    // TC39 (Bun) pattern - return initializer function
    return function (
      _value: undefined,
      context: TC39FieldDecoratorContext
    ): ((this: T, initialValue: unknown) => unknown) | void {
      const key = String(context.name)

      // Return an initializer that runs when the field is assigned
      return function (this: T, initialValue: unknown): unknown {
        const dreamClass = this.constructor as typeof Dream
        implementation(this, key, dreamClass)
        return initialValue
      }
    }
  } else {
    // Legacy (TypeScript/tsx) pattern - use addInitializer
    return function (_: undefined, context: DecoratorContext): void {
      const key = context.name

      context.addInitializer(function (this: T): void {
        const dreamClass = this.constructor as typeof Dream
        implementation(this, key, dreamClass)
      })
    }
  }
}

/**
 * Creates a method decorator that works with both Legacy and TC39 standards.
 *
 * Method decorators are simpler - both standards receive the method directly.
 * The difference is in how initialization happens.
 */
export function createMethodDecorator<T extends Dream = Dream>(
  implementation: (target: T, propertyKey: string, dreamClass: typeof Dream) => void
): any {
  if (isBunRuntime) {
    // TC39 pattern for methods
    return function (
      method: Function,
      context: { kind: 'method'; name: string | symbol }
    ): Function {
      const key = String(context.name)

      // Return a wrapper that initializes on first call
      let initialized = false
      return function (this: T, ...args: unknown[]): unknown {
        if (!initialized) {
          const dreamClass = this.constructor as typeof Dream
          implementation(this, key, dreamClass)
          initialized = true
        }
        return method.apply(this, args)
      }
    }
  } else {
    // Legacy pattern for methods
    return function (_: any, context: DecoratorContext): void {
      const key = context.name

      context.addInitializer(function (this: T): void {
        const dreamClass = this.constructor as typeof Dream
        implementation(this, key, dreamClass)
      })
    }
  }
}

/**
 * Creates a class decorator that works with both Legacy and TC39 standards.
 */
export function createClassDecorator(
  implementation: (dreamClass: typeof Dream) => void
): any {
  if (isBunRuntime) {
    // TC39 pattern for classes
    return function (Class: typeof Dream, _context: { kind: 'class' }): typeof Dream {
      implementation(Class)
      return Class
    }
  } else {
    // Legacy pattern for classes
    return function (_: any, context: DecoratorContext): void {
      context.addInitializer(function (this: Dream): void {
        const dreamClass = this.constructor as typeof Dream
        implementation(dreamClass)
      })
    }
  }
}

/**
 * Wraps a decorator function that was written for legacy TypeScript decorators
 * to also work with TC39 decorators. This is useful for complex decorators
 * like associations that have logic beyond simple implementation calls.
 *
 * The wrapper function receives (target, key, dreamClass) and should perform
 * all decorator logic.
 *
 * Usage:
 * ```ts
 * export default function HasMany(...) {
 *   return wrapFieldDecorator<BaseInstance>((target, key, dreamClass) => {
 *     // Complex decorator logic here
 *     if (!dreamClass['globallyInitializingDecorators']) {
 *       delete (target as any)[key]
 *       return
 *     }
 *     // ... rest of association setup
 *   })
 * }
 * ```
 */
export function wrapFieldDecorator<T extends Dream = Dream>(
  implementation: (target: T, key: string, dreamClass: typeof Dream) => void
): any {
  if (isBunRuntime) {
    // TC39 (Bun) pattern - return initializer function
    return function (
      _value: undefined,
      context: TC39FieldDecoratorContext
    ): ((this: T, initialValue: unknown) => unknown) | void {
      const key = String(context.name)

      // Return an initializer that runs when the field is assigned
      return function (this: T, initialValue: unknown): unknown {
        const dreamClass = this.constructor as typeof Dream
        implementation(this, key, dreamClass)
        return initialValue
      }
    }
  } else {
    // Legacy (TypeScript/tsx) pattern - use addInitializer
    return function (_: undefined, context: DecoratorContext): void {
      const key = context.name

      context.addInitializer(function (this: T): void {
        const dreamClass = this.constructor as typeof Dream
        implementation(this, key, dreamClass)
      })
    }
  }
}

/**
 * Creates a static method decorator that works with both Legacy and TC39 standards.
 * Static method decorators operate on the class itself (typeof Dream) rather than instances.
 */
export function createStaticMethodDecorator(
  implementation: (dreamClass: typeof Dream, key: string) => void
): any {
  if (isBunRuntime) {
    // TC39 pattern for static methods
    return function (
      method: Function,
      context: { kind: 'method'; name: string | symbol; static: true }
    ): Function {
      const key = String(context.name)

      // Return a wrapper that initializes on first call
      let initialized = false
      return function (this: typeof Dream, ...args: unknown[]): unknown {
        if (!initialized) {
          implementation(this, key)
          initialized = true
        }
        return method.apply(this, args)
      }
    }
  } else {
    // Legacy pattern for static methods
    return function (_: any, context: DecoratorContext & { static: true }): void {
      const key = context.name

      context.addInitializer(function (this: typeof Dream): void {
        implementation(this, key)
      })
    }
  }
}
