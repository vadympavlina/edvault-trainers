// The profile controls the room only. Port inspection has a separate pixel budget.
export function profile(choice, device, slow) {
  if (choice === 'eco' || choice === 'detail') return choice;
  return slow || device.hardwareConcurrency <= 4 || device.deviceMemory <= 4 ? 'eco' : 'detail';
}

export function pixelRatio(width, height, dpr, eco, inspecting, moving) {
  const pixels = inspecting ? 1350000 : eco ? (moving ? 340000 : 680000) : 2300000;
  return Math.min(dpr, inspecting ? 1.75 : eco ? 1 : 2, Math.sqrt(pixels / Math.max(1, width * height)));
}
