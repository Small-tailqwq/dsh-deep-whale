# Install dsh-deep-whale

For official DSH, choose the desktop or CLI Web steps below. These skins target 0.3.0-rc.1 through stable 0.3.0. For other host versions, choose a compatible skin release. If you use dsh-web (`@linxin666/dsh-web-all`), use its built-in skin center.

**One skin** can run on its own. The manager adds customization, version compatibility approval and switching. **For multiple skins, install the manager first** and keep it enabled so only one skin runs at a time.

## Official desktop app

Open **Plugins → Add plugin** in the sidebar. Add the packages you want one at a time and enable each when prompted. Desktop uses its own `desktop` profile. You can check installed packages in the app without the CLI.

| Plugin | npm package name |
|---|---|
| [maid-atelier](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-maid-atelier) | `@smalltailqwq/dsh-client-ui-skin-maid-atelier@0.3.0-rc.1` |
| [orca-link](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-orca-link) | `@smalltailqwq/dsh-client-ui-skin-orca-link@0.3.0-rc.1` |
| [Skin Manager](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-deep-whale-manager) | `@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@0.3.0-rc.1` |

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
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@0.3.0-rc.1'
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-maid-atelier@0.3.0-rc.1'
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-orca-link@0.3.0-rc.1'

# GitHub main
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/skin-manager'
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/maid-atelier'
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/orca-link'
```

Restart DSH once after adding packages. With the manager enabled, open **Settings → Skins** and click **Switch**. Subsequent switches take effect without restarting.

## Update

**Desktop** — If your plugin page has no update control, uninstall the plugin you want to update, add it again, enable it and restart DSH.

**CLI Web** — Keep only the names of installed packages in this command, then refresh the page.

```sh
dsh plugin --profile web update '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager' '@smalltailqwq/dsh-client-ui-skin-maid-atelier' '@smalltailqwq/dsh-client-ui-skin-orca-link'
```

With its default settings, the bundled pnpm 11.7.0 prefers npm releases at least 24 hours old. To request a new release immediately, use an explicit caret range in **Add plugin**, for example `@smalltailqwq/dsh-client-ui-skin-orca-link@^0.3.0-rc.1`. The equivalent CLI command is

```sh
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-orca-link@^0.3.0-rc.1'
```

This keeps the caret range for future updates and records an exception in `pnpm-workspace.yaml` under `minimumReleaseAgeExclude`. Omitting the caret pins the version. Other pnpm versions and policies can differ. The npm age check does not apply to GitHub installs.

See the [README](README.en.md) for local installs, switching, troubleshooting and credits. Artwork is licensed under CC BY-NC-SA 4.0 for noncommercial use.
