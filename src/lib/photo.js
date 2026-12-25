let three = null
export const registerCamera = (state) => { three = state }

const load = (name) => document.fonts.load(name).catch(() => {})

/** Renders the current view into a 1080 x 1350 picture with the tree's name under it. */
export async function takePhoto(title, line) {
  if (!three) throw new Error('The scene is not ready yet.')
  await Promise.all([load('64px "Bagel Fat One"'), load('30px "Lexend Variable"')])
  const [w, h] = [1080, 1350]
  const photo = document.createElement('canvas')
  photo.width = w
  photo.height = h
  const c = photo.getContext('2d')
  const styles = getComputedStyle(document.documentElement)
  const night = document.documentElement.classList.contains('is-night')
  c.fillStyle = styles.getPropertyValue('--room')
  c.fillRect(0, 0, w, h)

  // Clone the camera, frame the tree on its own, draw one frame, and copy it before the browser clears it.
  const { gl, scene, camera } = three
  const eye = camera.clone()
  eye.clearViewOffset()
  eye.aspect = w / h
  eye.position.set(0, 3.8, 19)
  eye.lookAt(0, 1.95, 0)
  eye.updateProjectionMatrix()
  const { size } = three
  const ratio = gl.getPixelRatio()
  gl.setPixelRatio(1)
  gl.setSize(w, h, false)
  gl.render(scene, eye)
  c.drawImage(gl.domElement, 0, 0, w, h)
  gl.setPixelRatio(ratio)
  gl.setSize(size.width, size.height, false)

  c.textAlign = 'center'
  c.fillStyle = night ? '#ffffff' : '#2a2159'
  c.font = '68px "Bagel Fat One"'
  c.fillText(title, w / 2, 130, w - 120)
  c.font = '500 30px "Lexend Variable"'
  c.fillText(line, w / 2, 184, w - 120)
  return new Promise((resolve, reject) => {
    photo.toBlob((b) => (b ? resolve(b) : reject(new Error('The picture could not be made.'))), 'image/png')
  })
}

export function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
