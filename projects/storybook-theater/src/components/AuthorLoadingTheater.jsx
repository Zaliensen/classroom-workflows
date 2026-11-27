import { AUTHOR_MODE } from '../publicationConfig.js'

function label(value = '', fallback = '') {
  return String(value || fallback || '').replace(/\s+/g, ' ').trim()
}

function storyPlanSummary(storyPlan = {}, storyContext = {}) {
  const blueprint = storyPlan.storyBlueprint || {}
  return {
    child: label(blueprint.student_name, storyContext.name || 'Student'),
    theme: label(blueprint.theme, storyContext.theme?.label || 'Story'),
    setting: label(blueprint.setting, storyPlan.setting?.label || 'story place'),
    helper: label(blueprint.helper_name, storyPlan.helper?.label || 'helper'),
    problem: label(blueprint.problem_object, storyPlan.problem?.objectLabel || 'story part'),
    action: label(blueprint.child_strategy, storyPlan.attempt?.label || storyPlan.attempt?.actionLabel || 'try'),
    change: label(blueprint.visible_change, storyPlan.climax?.sentence || 'the story changes'),
  }
}

export default function AuthorLoadingTheater({
  status = 'writing',
  storyPlan = {},
  storyContext = {},
  diagnostics = [],
  error = '',
  onRetry,
  onRestart,
}) {
  const summary = storyPlanSummary(storyPlan, storyContext)
  const failed = status === 'failed'
  return (
    <main className={`author-loading-theater${failed ? ' author-loading-theater--failed' : ''}`}>
      <section className="author-loading-theater__stage" aria-live="polite">
        <div className="author-loading-theater__sky">
          <span>*</span>
          <span>*</span>
          <span>*</span>
        </div>
        <div className="author-loading-theater__scene">
          <div className="author-loading-theater__card author-loading-theater__card--setting">
            {summary.setting}
          </div>
          <div className="author-loading-theater__actor author-loading-theater__actor--hero">
            <span>{summary.child}</span>
          </div>
          <div className="author-loading-theater__actor author-loading-theater__actor--helper">
            <span>{summary.helper}</span>
          </div>
          <div className="author-loading-theater__prop">
            <span>{summary.problem}</span>
          </div>
          <div className="author-loading-theater__action">
            {summary.action}
          </div>
        </div>
      </section>

      <section className="author-loading-theater__panel">
        <p className="author-loading-theater__eyebrow">{summary.theme} book</p>
        <h1>{failed ? 'The story needs another try.' : AUTHOR_MODE === 'local' ? 'Assembling a local draft...' : 'Writing your book...'}</h1>
        <p>
          {failed
            ? error || 'The story author is busy right now.'
            : AUTHOR_MODE === 'local' ? `${summary.child}'s choices are becoming a template-based draft for review.` : `${summary.child}'s choices are being sent to the configured author.`}
        </p>
        {!failed && (
          <div className="author-loading-theater__progress" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
        {failed && (
          <div className="author-loading-theater__actions">
            <button type="button" onClick={onRetry}>Try Again</button>
            <button type="button" onClick={onRestart}>Start Over</button>
          </div>
        )}
        {failed && diagnostics.length > 0 && (
          <details className="author-loading-theater__details">
            <summary>Author attempts</summary>
            <ul>
              {diagnostics.slice(0, 6).map((item, index) => (
                <li key={`${item.provider || 'provider'}-${index}`}>
                  {item.provider || 'provider'}: {item.code || item.status || item.error || 'failed'}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </main>
  )
}
