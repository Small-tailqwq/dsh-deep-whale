# Install dsh-deep-whale

For official DSH, choose the desktop or CLI Web steps below. The skins ship in two lines: npm tag `latest` (GitHub branch `main`) for DSH 0.3, and `next` (branch `dev`) for the DSH 0.4 preview. The steps below use `latest` and `main`; on the 0.4 preview, replace `@latest` with `@next` and `#main` with `#dev`. Use the same line for the manager and every skin. If you use dsh-web (`@linxin666/dsh-web-all`), use its built-in skin center.

**One skin** can run on its own. The manager adds customization, version compatibility approval and switching. **For multiple skins, install the manager first** and keep it enabled so only one skin runs at a time.

## Official desktop app

Open **Plugins → Add plugin** in the sidebar. Add the packages you want one at a time and enable each when prompted. Desktop uses its own `desktop` profile. You can check installed packages in the app without the CLI.

| Plugin | npm package name |
|---|---|
| [maid-atelier](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-maid-atelier) | `@smalltailqwq/dsh-client-ui-skin-maid-atelier@latest` |
| [orca-link](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-orca-link) | `@smalltailqwq/dsh-client-ui-skin-orca-link@latest` |
| [Skin Manager](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-deep-whale-manager) | `@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@latest` |

For the latest code from GitHub, paste one of these entries at a time into the same field.

```text
github:Small-tailqwq/dsh-deep-whale#main&path:/skin-manager
github:Small-tailqwq/dsh-deep-whale#main&path:/maid-atelier
github:Small-tailqwq/dsh-deep-whale#main&path:/orca-link
```

Restart DSH once. If you installed the manager, open **Settings → Skins** (设置 → 皮肤管理) and select a skin. With multiple skins the first restart shows the official UI until you make a selection.

## CLI Web

Use the profile you launch DSH with in place of `web` if it differs. Run each command separately.

```sh
dsh --version
dsh plugin --profile web list
```

If the list includes `@linxin666/dsh-web-all`, use dsh-web's skin center. If you have legacy `@dsh-external/*` skins from before 0.1.3, remove only the packages that appear in your list.

```sh
dsh plugin --profile web remove '@dsh-external/dsh-client-ui-skin-orca-link' '@dsh-external/dsh-client-ui-skin-maid-atelier' '@dsh-external/dsh-client-ui-skin-deep-whale-manager'
```

Choose npm or GitHub. Run only the lines for packages you need. If they are already installed, see [Update](#update).

```sh
# npm
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@latest'
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-maid-atelier@latest'
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-orca-link@latest'

# GitHub main
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/skin-manager'
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/maid-atelier'
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/orca-link'
```

Restart DSH once after adding packages. With the manager enabled, open **Settings → Skins** and click **Switch**. Subsequent switches take effect without restarting.

## Update

Update the skins and the skin manager together. An older manager may not read settings a newer skin has renamed, such as composer visibility, and shows their defaults instead. Updating the manager too brings your earlier choices back, except for settings you have changed since.

**Plugin page (desktop and Web)** — For npm installs, open the plugin under **Plugins**, expand **Versions**, tick **Show prereleases** and update to the version you want. Alternatively, uninstall the plugin, add it again, enable it and restart DSH.

**CLI Web, npm** — Rerun the `add` commands above to get the newest release on that tag, then refresh the page. Prereleases are pinned to the installed version, so `dsh plugin update` does not upgrade them.

**CLI Web, GitHub** — Keep only the names of installed packages in this command, then refresh the page.

```sh
dsh plugin --profile web update '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager' '@smalltailqwq/dsh-client-ui-skin-maid-atelier' '@smalltailqwq/dsh-client-ui-skin-orca-link'
```

DSH's bundled pnpm skips npm releases less than 24 hours old by default, so a tag may install an older release during that time. To get a new release right away, use its full version number instead of the tag. GitHub installs have no such limit.

See the [README](README.en.md) for local installs, switching, troubleshooting and credits. Artwork is licensed under CC BY-NC-SA 4.0 for noncommercial use.
