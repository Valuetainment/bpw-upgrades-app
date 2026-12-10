import { useEffect } from "react"

export const HEIGHT_MESSAGE = "bpw-upgrades:height"

export const useParentHeight = (): void => {
  useEffect(() => {
    if (window.parent === window) return

    let last = 0
    const post = () => {
      const height = Math.ceil(document.documentElement.scrollHeight)
      if (height === last) return
      last = height
      window.parent.postMessage({ type: HEIGHT_MESSAGE, height }, "*")
    }

    const observer = new ResizeObserver(post)
    observer.observe(document.body)
    post()
    return () => observer.disconnect()
  }, [])
}
