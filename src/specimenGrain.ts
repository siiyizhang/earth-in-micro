// Body particles share the same optical depth, color and size across specimens.
export function drawBodyGrain(
  ctx: CanvasRenderingContext2D, x: number, y: number, light: number, near: boolean,
) {
  ctx.fillStyle = `rgba(10,191,188,${(.13 + light * .52) * (near ? 1 : .55)})`
  ctx.beginPath()
  ctx.arc(x, y, .25 + light * .38, 0, Math.PI * 2)
  ctx.fill()
}
