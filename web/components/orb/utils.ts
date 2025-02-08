export function snapToGrid(x: number, y: number): [number, number] {
  const snappedX = Math.round(x / 128) * 128;
  const snappedY = Math.round(y / 128) * 128;
  return [snappedX, snappedY];
}
