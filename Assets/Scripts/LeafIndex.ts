import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import { C1_StartGlowsFirstFixture } from "./scenarios/C1_StartGlowsFirstFixture"
import { C2_WorksProblemCardPlacement } from "./scenarios/C2_WorksProblemCardPlacement"
import { C3_WorksAdvancesWithin2s } from "./scenarios/C3_WorksAdvancesWithin2s"
import { C4_ProblemReasonsAndToronto } from "./scenarios/C4_ProblemReasonsAndToronto"
import { C5_ReportAndStartOver } from "./scenarios/C5_ReportAndStartOver"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    { id: "C1_StartGlowsFirstFixture",    typename: C1_StartGlowsFirstFixture.getTypeName() },
    { id: "C2_WorksProblemCardPlacement", typename: C2_WorksProblemCardPlacement.getTypeName() },
    { id: "C3_WorksAdvancesWithin2s",     typename: C3_WorksAdvancesWithin2s.getTypeName() },
    { id: "C4_ProblemReasonsAndToronto",  typename: C4_ProblemReasonsAndToronto.getTypeName() },
    { id: "C5_ReportAndStartOver",        typename: C5_ReportAndStartOver.getTypeName() },
  ]
}
