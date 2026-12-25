import { useStore } from '../store/useStore.js'

const { say } = useStore.getState()

export async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text)
    say(done)
  } catch {
    say('Copying is blocked here. Select the link and copy it by hand.')
  }
}

export const canShare = typeof navigator !== 'undefined' && Boolean(navigator.share)

export async function share(title, text, url) {
  try {
    await navigator.share({ title, text, url })
  } catch (e) {
    if (e.name !== 'AbortError') copy(url, 'Link copied.')
  }
}
