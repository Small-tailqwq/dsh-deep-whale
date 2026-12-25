# Install dsh-deep-whale

For official DSH, choose the desktop or CLI Web steps below. The `0.3.0-rc.2` packages below target DSH 0.3.0-rc.2 through stable 0.3.0. On the DSH 0.4 preview, follow the same steps with `0.4.0-alpha.1` as the version for the manager and every skin; those skins target DSH 0.4.0-alpha.1 through stable 0.4.0. For other host versions, choose a compatible skin release. If you use dsh-web (`@linxin666/dsh-web-all`), use its built-in skin center.

**One skin** can run on its own. The manager adds customization, version compatibility approval and switching. **For multiple skins, install the manager first** and keep it enabled so only one skin runs at a time.

## Official desktop app

Open **Plugins → Add plugin** in the sidebar. Add the packages you want one at a time and enable each when prompted. Desktop uses its own `desktop` profile. You can check installed packages in the app without the CLI.

| Plugin | npm package name |
|---|---|
| [maid-atelier](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-maid-atelier) | `@smalltailqwq/dsh-client-ui-skin-maid-atelier@0.3.0-rc.2` |
| [orca-link](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-orca-link) | `@smalltailqwq/dsh-client-ui-skin-orca-link@0.3.0-rc.2` |
| [Skin Manager](https://www.npmjs.com/package/@smalltailqwq/dsh-client-ui-skin-deep-whale-manager) | `@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@0.3.0-rc.2` |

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
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@0.3.0-rc.2'
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-maid-atelier@0.3.0-rc.2'
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-orca-link@0.3.0-rc.2'

# GitHub main
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/skin-manager'
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/maid-atelier'
dsh plugin --profile web add 'github:Small-tailqwq/dsh-deep-whale#main&path:/orca-link'
```

Restart DSH once after adding packages. With the manager enabled, open **Settings → Skins** and click **Switch**. Subsequent switches take effect without restarting.

## Update

**Plugin page (desktop and Web)** — For npm installs, open the plugin under **Plugins**, expand **Versions**, tick **Show prereleases** and update to the version you want. Alternatively, uninstall the plugin, add it again, enable it and restart DSH.

**CLI Web, npm** — Rerun the `add` commands above with the new version number, then refresh the page. Prereleases are pinned to the installed version, so `dsh plugin update` does not upgrade them.

**CLI Web, GitHub** — Keep only the names of installed packages in this command, then refresh the page.

```sh
dsh plugin --profile web update '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager' '@smalltailqwq/dsh-client-ui-skin-maid-atelier' '@smalltailqwq/dsh-client-ui-skin-orca-link'
```

Include the version number when installing from npm. Without one, DSH's bundled pnpm only picks releases at least 24 hours old by default. GitHub installs have no such limit.

See the [README](README.en.md) for local installs, switching, troubleshooting and credits. Artwork is licensed under CC BY-NC-SA 4.0 for noncommercial use.
