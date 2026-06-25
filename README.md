# github-desktop-cli-for-beginners

A version of GitHub Desktop that reveals the underlying CLI git operations for git beginners.

As you use the familiar GitHub Desktop UI to commit, push, pull, merge, and more, a
companion view displays the actual `git` command(s) that ran under the hood — one line
per command — so you gradually learn the git CLI by example.

## Attribution

This project is a fork of [GitHub Desktop](https://github.com/desktop/desktop),
based on the stable [`release-3.6.0`](https://github.com/desktop/desktop/tree/release-3.6.0)
tag. GitHub Desktop is an open-source, [Electron](https://www.electronjs.org/)-based
app written in [TypeScript](https://www.typescriptlang.org) using
[React](https://reactjs.org/).

Upstream is tracked as the `upstream` git remote
(`https://github.com/desktop/desktop.git`); future releases can be merged in with
`git fetch upstream && git merge <release-tag>`.

## Building

To set up a development environment for building Desktop, see
[`docs/contributing/setup.md`](./docs/contributing/setup.md). The
[`docs/`](docs/) folder contains additional resources from the upstream project.

## License

**[MIT](LICENSE)** — see the LICENSE file, which retains GitHub, Inc.'s original
copyright alongside this fork's.

The MIT license grant is not for GitHub's trademarks, which include the logo
designs. GitHub reserves all trademark and copyright rights in and to all
GitHub trademarks. GitHub's logos include, for instance, the stylized
Invertocat designs that include "logo" in the file title in the following
folder: [logos](app/static/logos).

GitHub® and its stylized versions and the Invertocat mark are GitHub's
Trademarks or registered Trademarks. When using GitHub's logos, be sure to
follow the GitHub [logo guidelines](https://github.com/logos).
