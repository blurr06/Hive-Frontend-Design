import { useState } from 'react'
import { useRouter } from '../../lib/router'
import { useToast } from '../../lib/toast'
import { ExportIcon } from '../../lib/icons'
import { HayAiLockup } from '../../lib/hayAiBrand'
import {
  assetRows,
  attackStages,
  commandActions,
  coverageIssues,
  healthServices,
  insights,
  integrations,
  remediationTiles,
  riskyAssets,
  statusCards,
  trendBars,
} from './data'
import {
  AssetRowItem,
  AttackConnector,
  AttackStage,
  CoverageIssueCard,
  HomeCommandStrip,
  HomeHealthRibbon,
  IntegrationTile,
  RemediationTileItem,
  StatusCard,
  TrendBarRow,
  insightTone,
} from './components'
import { PlayCircleIcon, RoutingIcon } from './icons'

export function Home() {
  const { show } = useToast()
  const { navigate } = useRouter()
  const [scanning, setScanning] = useState(false)
  const [activeAttackStageId, setActiveAttackStageId] = useState(attackStages[attackStages.length - 1]?.id ?? attackStages[0]?.id ?? '')

  const activeAttackIndex = Math.max(
    0,
    attackStages.findIndex((stage) => stage.id === activeAttackStageId),
  )

  const runScan = () => {
    if (scanning) return
    setScanning(true)
    show('Validation scan queued across all connected sensors.')
    window.setTimeout(() => setScanning(false), 2400)
  }

  return (
    <main className="home-v2">
      <header className="home-head">
        <div className="home-head-left">
          <span className="home-head-overline">HIVE</span>
          <h1 className="home-head-title">Security Validation Platform</h1>
        </div>
        <div className="home-head-actions">
          <button type="button" className="home-btn is-ghost" onClick={() => show('Exporting dashboard snapshot…')}>
            <ExportIcon />
            <span>Export</span>
          </button>
          <span className="home-head-divider" aria-hidden="true" />
          <button type="button" className={`home-btn is-primary ${scanning ? 'is-loading' : ''}`} onClick={runScan} disabled={scanning}>
            <PlayCircleIcon />
            <span>{scanning ? 'Scanning…' : 'Run a Scan'}</span>
          </button>
        </div>
      </header>

      <HomeHealthRibbon services={healthServices} />

      <section className="home-status-strip">
        {statusCards.map((card) => (
          <StatusCard key={card.id} {...card} />
        ))}
      </section>

      <section className="home-insights-row">
        <article className="home-insights-card">
          <div className="home-insights-grid">
            {insights.map((insight) => {
              const Icon = insight.icon

              return (
                <div key={insight.id} className="home-insight">
                  <span className={`home-insight-icon ${insightTone(insight.id)}`}>
                    <Icon />
                  </span>
                  <div className="home-insight-text">
                    <strong>{insight.title}</strong>
                    <p>{insight.body}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <div className="home-kpi-row">
          <article className="home-kpi">
            <span className="home-kpi-label">Org Risk Score</span>
            <div className="home-kpi-stack">
              <span className="home-kpi-value is-orange">742</span>
              <span className="home-kpi-foot is-green">↘ -12% Improved</span>
            </div>
          </article>
          <article className="home-kpi">
            <span className="home-kpi-label">Critical Paths</span>
            <div className="home-kpi-stack">
              <span className="home-kpi-value">03</span>
              <span className="home-kpi-foot is-amber">↗ Active Threat</span>
            </div>
          </article>
        </div>
      </section>

      <section className="home-analytics-row">
        <article className="home-panel">
          <header className="home-panel-head">
            <span className="home-panel-title">TREND ANALYTICS</span>
          </header>
          <div className="home-trend-stack">
            {trendBars.map((bar) => (
              <TrendBarRow key={bar.label} {...bar} />
            ))}
          </div>
          <div className="home-ciso">
            <span className="home-ciso-label">CISO Insight</span>
            <p>
              "Exposure is trending down while control strength grows. However, detection gaps are widening— visibility is
              currently our weakest link."
            </p>
          </div>
        </article>

        <article className="home-panel">
          <header className="home-panel-head">
            <span className="home-panel-title">ASSET RISK DISTRIBUTION</span>
          </header>
          <div className="home-asset-list">
            {assetRows.map((row) => (
              <AssetRowItem key={row.label} {...row} />
            ))}
          </div>
        </article>

        <article className="home-panel">
          <header className="home-panel-head">
            <span className="home-panel-title">COVERAGE METRICS</span>
          </header>
          <div className="home-cov-split">
            <div className="home-cov-cell">
              <span className="home-cov-value is-orange">78%</span>
              <span className="home-cov-caption">VALIDATION COVERED</span>
            </div>
            <div className="home-cov-cell">
              <span className="home-cov-value is-ink">22%</span>
              <span className="home-cov-caption">UNVALIDATION ASSETS</span>
            </div>
          </div>
          <div className="home-cov-integrations">
            {integrations.map((integration) => (
              <IntegrationTile key={integration.label} {...integration} />
            ))}
          </div>
        </article>
      </section>

      <section className="home-attack">
        <header className="home-attack-head">
          <div className="home-attack-title">
            <RoutingIcon />
            <span>Active Strategic Attack Path</span>
          </div>
          <div className="home-attack-meta">
            <div className="home-attack-meta-cell">
              <span className="home-attack-meta-label">Path Status</span>
              <span className="home-attack-meta-value is-green">CONFIRMED</span>
            </div>
            <div className="home-attack-meta-cell">
              <span className="home-attack-meta-label">Risk Level</span>
              <span className="home-attack-meta-value is-red">CRITICAL</span>
            </div>
            <div className="home-attack-meta-cell">
              <span className="home-attack-meta-label">Total Steps</span>
              <span className="home-attack-meta-value is-ink">5 STAGES</span>
            </div>
          </div>
        </header>
        <div className="home-attack-flow">
          {attackStages.map((stage, index) => (
            <div key={stage.id} className="home-attack-step-wrap">
              <AttackStage {...stage} active={stage.id === activeAttackStageId} onSelect={() => setActiveAttackStageId(stage.id)} />
              {index < attackStages.length - 1 ? <AttackConnector active={index < activeAttackIndex} delay={index * 220} /> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="home-bottom-row">
        <article className="home-panel home-risky">
          <header className="home-panel-head">
            <span className="home-panel-title">TOP RISKY ASSETS</span>
          </header>
          <div className="home-risky-table">
            <div className="home-risky-head">
              <span>Asset</span>
              <span>Environment</span>
              <span>Risk Score Drivers</span>
            </div>
            {riskyAssets.map((asset) => (
              <div key={asset.asset} className="home-risky-row">
                <span className="home-risky-cell is-mono">{asset.asset}</span>
                <span className="home-risky-cell">
                  {asset.env} <em className="home-risky-score">{asset.envScore}</em>
                </span>
                <span className="home-risky-cell">{asset.drivers}</span>
              </div>
            ))}
          </div>
        </article>

        <div className="home-cov-col">
          <span className="home-col-heading">COVERAGE METRICS</span>
          <div className="home-cov-stack">
            {coverageIssues.map((issue) => (
              <CoverageIssueCard key={issue.id} issue={issue} onView={() => navigate('/detect/findings/sca')} />
            ))}
          </div>
        </div>
      </section>

      <section className="home-remediate">
        <div className="home-remediate-left">
          <h2>
            <span>Orchestrate Remediation with</span>
            <HayAiLockup label="Hay AI" variant="glow" size={22} className="home-remediate-brand" showLogo={false} />
          </h2>
          <p>
            Our AI models have synthesized the current risk landscape into priority remediation paths. Each path includes
            pre-validated automation scripts for immediate deployment.
          </p>
          <div className="home-remediate-ctas">
            <button type="button" className="home-cta is-primary" onClick={() => show('Exploring Path A with Hay AI…')}>
              EXPLORE PATH A
            </button>
            <button type="button" className="home-cta is-ghost" onClick={() => show('Opening logic model in Hay AI workspace.')}>
              VIEW LOGIC MODEL
            </button>
          </div>
        </div>
        <div className="home-remediate-grid">
          {remediationTiles.map((tile) => (
            <RemediationTileItem key={tile.id} tile={tile} onClick={() => show(`Queued ${tile.title}.`)} />
          ))}
        </div>
      </section>

      <HomeCommandStrip
        actions={commandActions}
        onAction={(action) => show(`Hay AI quick action: ${action.label}`)}
        onGenerate={() => {
          navigate('/decide/hay-ai')
          show('Opening Hay AI Copilot.')
        }}
        onHistory={() => show('Opening Hay AI conversation history.')}
        onCommandPalette={() => show('Command palette opened for Hay AI prompts.')}
      />
    </main>
  )
}
