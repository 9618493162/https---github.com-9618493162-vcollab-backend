import { lazy, ComponentType } from 'react'

/**
 * Lazy load a component with a delay to show loading state
 */
export const lazyLoad = <T extends ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  minLoadTime = 300
) => {
  return lazy(() =>
    Promise.all([
      importFunc(),
      new Promise(resolve => setTimeout(resolve, minLoadTime))
    ]).then(([moduleExports]) => moduleExports)
  )
}

/**
 * Debounce function to limit execution rate
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * Throttle function to limit execution frequency
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Measure component render performance
 */
export const measurePerformance = (componentName: string, callback: () => void) => {
  if (import.meta.env.DEV) {
    const start = performance.now()
    callback()
    const end = performance.now()
    console.log(`[Performance] ${componentName} rendered in ${(end - start).toFixed(2)}ms`)
  } else {
    callback()
  }
}

/**
 * Preload an image
 */
export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve()
    img.onerror = reject
    img.src = src
  })
}

/**
 * Prefetch a route component
 */
export const prefetchRoute = async (importFunc: () => Promise<any>) => {
  try {
    await importFunc()
  } catch (err) {
    console.error('Failed to prefetch route:', err)
  }
}

/**
 * Check if device has a slow connection
 */
export const isSlowConnection = (): boolean => {
  if ('connection' in navigator) {
    const conn = (navigator as any).connection
    return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g'
  }
  return false
}

/**
 * Virtual scroll helper for large lists
 */
export const getVisibleItems = <T>(
  items: T[],
  scrollTop: number,
  containerHeight: number,
  itemHeight: number
): { visibleItems: T[]; offsetY: number; startIndex: number } => {
  const startIndex = Math.floor(scrollTop / itemHeight)
  const endIndex = Math.ceil((scrollTop + containerHeight) / itemHeight)
  
  const visibleItems = items.slice(startIndex, endIndex)
  const offsetY = startIndex * itemHeight
  
  return { visibleItems, offsetY, startIndex }
}

/**
 * Memoization helper
 */
export const memoize = <T extends (...args: any[]) => any>(fn: T): T => {
  const cache = new Map()
  
  return ((...args: Parameters<T>) => {
    const key = JSON.stringify(args)
    if (cache.has(key)) {
      return cache.get(key)
    }
    const result = fn(...args)
    cache.set(key, result)
    return result
  }) as T
}

/**
 * Web Worker helper for heavy computations
 */
export const runInWorker = <T>(fn: () => T): Promise<T> => {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      URL.createObjectURL(
        new Blob([`(${fn.toString()})()`], { type: 'application/javascript' })
      )
    )
    
    worker.onmessage = (e) => {
      resolve(e.data)
      worker.terminate()
    }
    
    worker.onerror = (e) => {
      reject(e)
      worker.terminate()
    }
  })
}

/**
 * Bundle size analyzer - log imported module sizes in dev
 */
export const logModuleSize = (moduleName: string, module: any) => {
  if (import.meta.env.DEV) {
    const size = new Blob([JSON.stringify(module)]).size
    console.log(`[Bundle] ${moduleName}: ${(size / 1024).toFixed(2)} KB`)
  }
}

/**
 * Request idle callback wrapper
 */
export const runWhenIdle = (callback: () => void): void => {
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(callback)
  } else {
    setTimeout(callback, 1)
  }
}
