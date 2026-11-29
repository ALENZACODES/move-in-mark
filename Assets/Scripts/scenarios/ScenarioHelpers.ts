import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils"
import { MoveInMark } from "../MoveInMark"

export function getController(): MoveInMark {
  const root = findSceneObjectByName("MoveInMark")
  if (!root) throw new Error("MoveInMark scene object not found")
  const mim = root.getComponent(MoveInMark.getTypeName()) as MoveInMark
  if (!mim) throw new Error("MoveInMark script not attached to MoveInMark scene object")
  return mim
}

export async function resetAndSettle(): Promise<void> {
  const mim = getController()
  mim.simulateReset()
  await sleep(100)
}
