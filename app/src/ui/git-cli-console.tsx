import * as React from 'react'
import { Disposable } from 'event-kit'
import { Octicon } from './octicons'
import * as octicons from './octicons/octicons.generated'
import { Button } from './lib/button'
import { Checkbox, CheckboxValue } from './lib/checkbox'
import {
  IGitCommandLogEntry,
  onGitCommandLogged,
  getRecentGitCommands,
  formatGitCommand,
  isInterestingGitCommand,
} from '../lib/git-cli-log'

interface IGitCliConsoleProps {
  /** Invoked when the user dismisses the console. */
  readonly onClose: () => void
}

interface IGitCliConsoleState {
  /** All captured commands (oldest first). */
  readonly entries: ReadonlyArray<IGitCommandLogEntry>

  /**
   * Whether to also show the chatty background "plumbing" commands. Off by
   * default so beginners only see the operations they triggered.
   */
  readonly showPlumbing: boolean
}

/**
 * A dockable panel that displays the underlying git CLI commands Desktop runs,
 * one line per command — a "learn the git CLI by example" console.
 *
 * It subscribes directly to the git command emitter rather than routing the
 * (very frequent) command stream through the global app state, keeping the
 * high-frequency log decoupled from app-wide re-renders.
 */
export class GitCliConsole extends React.Component<
  IGitCliConsoleProps,
  IGitCliConsoleState
> {
  private subscription: Disposable | null = null
  private listRef = React.createRef<HTMLOListElement>()
  private wasScrolledToBottom = true

  public constructor(props: IGitCliConsoleProps) {
    super(props)
    this.state = {
      entries: getRecentGitCommands(),
      showPlumbing: false,
    }
  }

  public componentDidMount() {
    this.subscription = onGitCommandLogged(this.onGitCommandLogged)
    this.scrollToBottom()
  }

  public componentWillUnmount() {
    this.subscription?.dispose()
    this.subscription = null
  }

  public getSnapshotBeforeUpdate() {
    // Remember whether the user was pinned to the bottom before the new entry
    // arrives, so we only auto-scroll when they haven't scrolled up to read.
    const list = this.listRef.current
    if (list !== null) {
      const distanceFromBottom =
        list.scrollHeight - list.scrollTop - list.clientHeight
      this.wasScrolledToBottom = distanceFromBottom < 8
    }
    return null
  }

  public componentDidUpdate() {
    if (this.wasScrolledToBottom) {
      this.scrollToBottom()
    }
  }

  private scrollToBottom() {
    const list = this.listRef.current
    if (list !== null) {
      list.scrollTop = list.scrollHeight
    }
  }

  private onGitCommandLogged = (entry: IGitCommandLogEntry) => {
    this.setState(prev => ({ entries: [...prev.entries, entry] }))
  }

  private onShowPlumbingChanged = (
    event: React.FormEvent<HTMLInputElement>
  ) => {
    this.setState({ showPlumbing: event.currentTarget.checked })
  }

  private onClear = () => {
    this.setState({ entries: [] })
  }

  private getVisibleEntries(): ReadonlyArray<IGitCommandLogEntry> {
    if (this.state.showPlumbing) {
      return this.state.entries
    }
    return this.state.entries.filter(isInterestingGitCommand)
  }

  private renderEntry(entry: IGitCommandLogEntry) {
    const time = new Date(entry.timestamp).toLocaleTimeString()
    const failed = entry.exitCode !== 0
    const className = failed
      ? 'git-cli-console-entry failed'
      : 'git-cli-console-entry'

    return (
      <li key={entry.id} className={className}>
        <span className="git-cli-console-time">{time}</span>
        <span className="git-cli-console-command">
          <span className="prompt">$</span> {formatGitCommand(entry)}
        </span>
        {failed && (
          <span className="git-cli-console-exit">exit {entry.exitCode}</span>
        )}
      </li>
    )
  }

  public render() {
    const entries = this.getVisibleEntries()

    return (
      <div
        className="git-cli-console"
        role="region"
        aria-label="Git CLI console"
      >
        <header className="git-cli-console-header">
          <Octicon symbol={octicons.terminal} />
          <span className="git-cli-console-title">Git CLI console</span>
          <Checkbox
            label="Show background commands"
            value={
              this.state.showPlumbing ? CheckboxValue.On : CheckboxValue.Off
            }
            onChange={this.onShowPlumbingChanged}
          />
          <div className="git-cli-console-actions">
            <Button onClick={this.onClear}>Clear</Button>
            <button
              type="button"
              className="git-cli-console-close"
              onClick={this.props.onClose}
              aria-label="Close Git CLI console"
            >
              <Octicon symbol={octicons.x} />
            </button>
          </div>
        </header>
        {entries.length === 0 ? (
          <div className="git-cli-console-empty">
            Perform an action like committing or pushing and the git command
            will appear here.
          </div>
        ) : (
          <ol className="git-cli-console-list" ref={this.listRef}>
            {entries.map(entry => this.renderEntry(entry))}
          </ol>
        )}
      </div>
    )
  }
}
