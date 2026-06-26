import { Emitter, Disposable } from 'event-kit'

/**
 * A single git command executed by the app, captured for the "CLI for
 * beginners" console.
 *
 * The whole point of this fork is to teach the git CLI by example: every time
 * Desktop shells out to git on the user's behalf we record the exact command
 * here so it can be surfaced in the UI, one line at a time.
 */
export interface IGitCommandLogEntry {
  /** Monotonically increasing id, useful for React keys and ordering. */
  readonly id: number

  /**
   * The caller context label passed to `git()` (e.g. "commit", "push"). This
   * is what lets us tell user-initiated operations apart from the chatty
   * background plumbing (status, rev-parse, for-each-ref, ...).
   */
  readonly name: string

  /** The git CLI arguments, e.g. ["commit", "-m", "my message"]. */
  readonly args: ReadonlyArray<string>

  /** The repository working directory the command ran in. */
  readonly path: string

  /** The process exit code. */
  readonly exitCode: number

  /** Wall-clock duration in milliseconds, if it could be measured. */
  readonly durationMs: number | null

  /** When the command completed (epoch milliseconds). */
  readonly timestamp: number
}

/** The shape of the information captured at the call site in core.ts. */
export type GitCommandLogInput = Omit<IGitCommandLogEntry, 'id' | 'timestamp'>

const emitter = new Emitter()
const commandLoggedEvent = 'git-command-logged'

let nextId = 1

/**
 * The most recent commands, kept in memory so the console can show history
 * that happened before it was opened. Oldest first; capped at maxBufferLength.
 */
const buffer: IGitCommandLogEntry[] = []
const maxBufferLength = 500

/**
 * Record a git command that Desktop just executed. Called from the single
 * `git()` chokepoint in core.ts, so this sees every git invocation.
 */
export function recordGitCommand(input: GitCommandLogInput): void {
  const entry: IGitCommandLogEntry = {
    id: nextId++,
    timestamp: Date.now(),
    ...input,
  }

  buffer.push(entry)
  if (buffer.length > maxBufferLength) {
    buffer.shift()
  }

  emitter.emit(commandLoggedEvent, entry)
}

/** Subscribe to git commands as they are executed. */
export function onGitCommandLogged(
  fn: (entry: IGitCommandLogEntry) => void
): Disposable {
  return emitter.on(commandLoggedEvent, fn)
}

/**
 * Get the buffered recent commands (oldest first). Used to seed the console
 * with history when it first opens.
 */
export function getRecentGitCommands(): ReadonlyArray<IGitCommandLogEntry> {
  return buffer.slice()
}

/**
 * The git subcommands that correspond to deliberate, user-initiated actions —
 * the ones a beginner is most likely to recognize from clicking a button in
 * the UI (commit, push, merge, ...). Everything else (status, rev-parse,
 * for-each-ref, config, ...) is the background "plumbing" Desktop runs
 * constantly to keep the UI fresh, and is hidden by default to avoid
 * overwhelming a learner.
 */
const interestingSubcommands = new Set<string>([
  'commit',
  'push',
  'pull',
  'fetch',
  'merge',
  'rebase',
  'checkout',
  'switch',
  'branch',
  'stash',
  'cherry-pick',
  'revert',
  'tag',
  'clone',
  'init',
  'reset',
  'restore',
  'add',
  'rm',
  'mv',
  'remote',
  'clean',
])

/**
 * Is this a deliberate, user-initiated command (as opposed to background
 * plumbing)? Based on the git subcommand, e.g. `args[0]`.
 */
export function isInterestingGitCommand(entry: IGitCommandLogEntry): boolean {
  const subcommand = entry.args[0]
  return subcommand !== undefined && interestingSubcommands.has(subcommand)
}

/**
 * Build the human-readable `git ...` command string for an entry, applying
 * light quoting so that arguments containing whitespace read the way a user
 * would actually type them in a terminal.
 */
export function formatGitCommand(entry: IGitCommandLogEntry): string {
  const quoted = entry.args.map(arg => (/\s/.test(arg) ? `"${arg}"` : arg))
  return `git ${quoted.join(' ')}`
}
