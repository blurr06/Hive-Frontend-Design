import { useState } from 'react'
import { Breadcrumb } from './layout/Breadcrumb'
import { Sidebar } from './layout/Sidebar'
import { Topbar } from './layout/Topbar'
import { useRouter } from './lib/router'
import { Notifications, Profile } from './pages/Account'
import { Organizations as CodefabricsOrganizations, Policies as CodefabricsPolicies } from './pages/Codefabrics'
import { Approvals, HayAI, Remediation, RiskDecisions } from './pages/Decide'
import { AssetInventory, RiskSignals } from './pages/Detect'
import { AssetCoverage, ByosIngestHistory, DiscoveryRuns, Integrations } from './pages/DetectOps'
import { ApplicationFindings } from './pages/DetectFindings'
import { ActiveValidation, ComplianceReadiness, GlobalSBOM, RiskDecision, SupplyChainGovernance } from './pages/Exposure'
import { ExposureSummary } from './pages/ExposureSummary'
import { Home } from './pages/Home'
import { Alerts, ScenarioLibrary, TrendsDrift } from './pages/Monitor'
import { Placeholder } from './pages/Placeholder'
import { ExecutiveReport, SupplyChainReport, TechnicalReport } from './pages/Report'
import { BlockedPolicy, Scheduled, ValidatedFindings, ValidationRuns } from './pages/Validations'
import { breadcrumbFor, navGroups } from './data/nav'

function findLabel(path: string): string {
  if (path === '/' || path === '') return 'Home'
  for (const group of navGroups) {
    const match = group.items.find((item) => item.path === path)
    if (match) return match.label
  }
  return 'Workspace'
}

const routes: Record<string, () => JSX.Element> = {
  '/': Home,
  '': Home,
  '/exposure/summary': ExposureSummary,
  '/exposure/active-validation': ActiveValidation,
  '/exposure/risk-decision': RiskDecision,
  '/exposure/compliance': ComplianceReadiness,
  '/exposure/supply-chain': SupplyChainGovernance,
  '/exposure/sbom': GlobalSBOM,
  '/validations/runs': ValidationRuns,
  '/validations/scheduled': Scheduled,
  '/validations/findings': ValidatedFindings,
  '/validations/blocked': BlockedPolicy,
  '/detect/signals': RiskSignals,
  '/detect/coverage': AssetCoverage,
  '/detect/discovery': DiscoveryRuns,
  '/detect/integrations': Integrations,
  '/detect/byos': ByosIngestHistory,
  '/detect/inventory': AssetInventory,
  '/detect/findings': ApplicationFindings,
  '/detect/findings/sca': ApplicationFindings,
  '/detect/findings/iac': ApplicationFindings,
  '/detect/findings/secrets': ApplicationFindings,
  '/detect/findings/containers': ApplicationFindings,
  '/detect/findings/ai-ml': ApplicationFindings,
  '/monitor/trends': TrendsDrift,
  '/monitor/alerts': Alerts,
  '/monitor/scenarios': ScenarioLibrary,
  '/decide/risk': RiskDecisions,
  '/decide/approvals': Approvals,
  '/decide/remediation': Remediation,
  '/decide/hay-ai': HayAI,
  '/codefabrics/organizations': CodefabricsOrganizations,
  '/codefabrics/policies': CodefabricsPolicies,
  '/report/executive': ExecutiveReport,
  '/report/technical': TechnicalReport,
  '/report/supply-chain': SupplyChainReport,
  '/account/profile': Profile,
  '/account/notifications': Notifications,
}

function Route({ path }: { path: string }) {
  const Page = routes[path]
  if (Page) return <Page />
  const crumb = breadcrumbFor(path)
  const title = findLabel(path)
  return (
    <Placeholder
      title={title}
      description={crumb.group ? `${title} lives under ${crumb.group}. The interactive view is queued for the next build pass.` : undefined}
    />
  )
}

function App() {
  const { path } = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const isHome = path === '/' || path === ''

  return (
    <div className="app-frame">
      <div
        aria-hidden={!sidebarOpen}
        className={`app-scrim ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      <div className="dashboard-shell">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className={`workspace ${isHome ? 'is-home' : ''}`}>
          <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
          {!isHome ? <Breadcrumb /> : null}
          <Route path={path} />
        </div>
      </div>
    </div>
  )
}

export default App
