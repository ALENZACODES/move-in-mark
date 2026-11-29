import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

@component
export class ZCapture_Report extends Scenario {
  async run(): Promise<void> {
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    await sleep(100)
    mim.simulatePinchFixture(0)
    await sleep(60)
    mim.simulatePinchProblem()
    await sleep(60)
    mim.simulatePinchReason(2)
    await sleep(900)
    for (let i = 1; i < 8; i++) {
      mim.simulatePinchFixture(i)
      await sleep(60)
      mim.simulatePinchWorks()
      await sleep(900)
    }
    await sleep(30000)
  }
}
