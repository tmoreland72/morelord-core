/** Scene activation may return while Foundry's queued canvas draw is still running. */
export async function waitForSceneReady(scene, {timeoutMs = 30000} = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (canvas.ready && canvas.scene?.id === scene.id) return scene;
    await new Promise(resolve => setTimeout(resolve, 40));
  }
  throw Error(`The scene ${scene.name ?? scene.id} did not finish loading.`);
}
