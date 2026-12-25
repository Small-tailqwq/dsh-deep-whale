# DSH Skin Manager

A DeepSeek Harness (DSH) plugin for switching between installed skins and tuning each skin's own options.

![皮肤管理器功能预览](https://raw.githubusercontent.com/Small-tailqwq/dsh-deep-whale/main/skin-manager/docs/preview.zh.svg)

当前适配官方 `dsh-v0.4.0-alpha.1`（`e018ed8b99eca2bef24dcd5299146e4e9ab002c4`），管理请求使用 WebServer 的路由认证和 owner 身份参数；早于 0.2.3-alpha.2 的宿主没有这套路由接口。

`skin-manager` 是常驻的通用皮肤管理模块。它在 DSH 设置页注册“皮肤管理”一级页面，并提供：

- 从当前 Web profile 的依赖中发现所有带有效 `skin.json` 的皮肤；
- 在官方默认与任意已安装皮肤之间互斥切换；
- 桌面切换同时核对宿主插件清单与页面激活标记；若宿主仍发布已销毁并停用的旧皮肤，自动重新启用旧皮肤后再切回目标，最多恢复一次。正常切换不增加中间步骤，多套皮肤同时生效时显示冲突。
- 启动时兜底检测 profile→home 两层的有效启停状态；若两套及以上皮肤会同时启用，原子回退到官方默认；
- 渲染活动皮肤通过版本化协议主动暴露的开关、下拉、复选组、滑杆、颜色与可见时段配置项；当前声明使用 v2，manager 仍兼容已发布的完整 v1 声明，包括颜色、复选组、条件显示与旧值映射；
- 通用的可见时段（如「定时隐藏立绘」）：按本机时间设置多个显示或隐藏时段，首次开启时预填 09:00–12:00 和 14:00–17:00；
- 按皮肤声明的 `groups` 分组渲染设置项，依赖项缩进在其父项下方，被锁定的项注明原因。
- DSH 0.1.7+ 会自动停用未声明支持当前版本的皮肤；管理页会标出这类皮肤，点「切换」并确认后，通过 DSH 自己的放行接口只放行"这个皮肤版本 + 这个 DSH 版本"，不会自动放行；
- 窄屏（宽度小于 1024px，与 DSH 自身的侧栏折叠断点一致）下，再点一次已打开的「插件」等全局面板入口即可回到原来的对话。
- Windows 桌面端可选开启「桌面快捷方式跟随皮肤」（默认关闭），见下方「桌面图标」。
- macOS 桌面端可选开启「Finder 中的应用图标跟随皮肤」（默认关闭）。
- 管理页末尾的「插件图标 → 使用皮肤预设图标」可将官方预设插件的列表及详情图标切换为当前皮肤提供的图形；默认关闭，设置包含在备份中。未登记的插件及未提供图标的皮肤保留原图。

> 若已安装 `@linxin666/dsh-web-all`（dsh-web），请使用 dsh-web 自带的皮肤中心/安装入口及其 `maid-atelier`、`orca-link` 适配版，不要安装本管理器或执行下面的 standalone 安装命令。两种发行方式不能在同一 profile 中叠装。

与皮肤一起，从 npm 安装：

```sh
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@0.4.0-alpha.1' && dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-maid-atelier@0.4.0-alpha.1' && dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-orca-link@0.4.0-alpha.1'
```

两款皮肤支持 DSH 0.4.0-alpha.1 至 0.4.0 正式版，已在 0.4.0-alpha.1 上验证。DSH 0.3 请安装 `0.3.0-rc.2`。桌面版安装、从 GitHub 安装、更新与排错见[仓库 README](https://github.com/Small-tailqwq/dsh-deep-whale#readme)（[English](https://github.com/Small-tailqwq/dsh-deep-whale/blob/main/README.en.md)）。

首次安装后重启一次 DSH；首次重启时管理器兜底检测到两套及以上皮肤同时启用会原子回退官方默认，之后在“设置 → 皮肤管理”切换。本地开发时对 skin-manager 与皮肤目录分别以绝对路径 link，不要与 npm 安装混跑（同一包名，后 add 覆盖）。

切换与启动兜底都会同步改写当前 Web profile 与优先级更高的 home patch 中的标准 `dsh-skin managed` 区段；区段外的用户 YAML 保持不变。区段只拥有已发现皮肤与 `ui-skin-*` 的行：DSH 0.1.7+ 把设置（如 `ui-theme`）追加到 patch 末尾而落进区段时，这些非皮肤行在重建时会原样移到区段之前。已有零套或一套皮肤启用时，启动兜底不写文件。自定义配置按 `skinId` 保存在浏览器 `localStorage`，不会修改模型请求或 DSH 服务。

## 皮肤接入

激活管理只要求皮肤包导出有效的 `skin.json`，其中 `package` 必须等于实际包名，且包含 `id`、`bodyAttr` 和 `wiring.id`。需要详细配置的皮肤再从自己的 client 入口调用 `exposeSkinCustomization()`：

```ts
import {
  exposeSkinCustomization,
  SKIN_CUSTOMIZATION_PROTOCOL,
} from '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager/protocol'

const dispose = exposeSkinCustomization({
  protocol: SKIN_CUSTOMIZATION_PROTOCOL,
  skinId: 'deepcel',
  title: 'Deepcel',
  groups: [
    { key: 'artwork', label: '立绘', labelEn: 'Artwork' },
    { key: 'appearance', label: '外观', labelEn: 'Appearance' },
  ],
  settings: [
    { key: 'artwork', group: 'artwork', type: 'boolean', label: '显示立绘', defaultValue: true },
    {
      key: 'accentTargets',
      group: 'artwork',
      type: 'checkbox-group',
      label: '强调目标',
      defaultValue: [],
      visibleWhen: { key: 'artwork', values: [true] },
      options: [{ value: 'title', label: '标题' }, { value: 'frame', label: '边框' }],
    },
    {
      key: 'sfwMode',
      group: 'artwork',
      type: 'visibility-schedule',
      label: '定时隐藏立绘',
      defaultValue: { enabled: false, outside: 'visible', ranges: [] },
    },
    { key: 'accent', group: 'appearance', type: 'color', label: '强调色', defaultValue: '#ff536f' },
  ],
  apply(state) {
    // state === null 时恢复本皮肤拥有的 DOM/CSS 状态。
    // state.visibility.sfwMode 是管理器按时间规则算出的当前可见性。
  },
})
```

使用 `visibleWhen.anyOf` 时，顶层的 `key` 和 `values` 也要对应其中一个条件，旧版管理器只读取这两个字段。

设置项改名或合并时，用 `legacyValue` 把旧键的值映射到新键；传数组则按顺序取第一个能映射的旧键。下拉框的某个选项被删掉后，也可以用它指定替代值。完整类型见 [protocol.ts](src/protocol.ts)。

将返回的 `dispose` 注册到皮肤的 Cordis effect 中。

## 桌面图标

macOS 桌面端可以在「设置 → 皮肤管理 → 桌面」开启「Finder 中的应用图标跟随皮肤」。图标随女仆工坊或虎鲸链路切换，关闭开关或切回官方默认后还原。Dock 和 ⌘+Tab 中的运行图标仍由宿主管理。管理器会保留用户手动设置的 Finder 图标。

macOS Tahoe 的 Apps 应用网格如果已经打开，可能还显示旧图标。按 Esc 关闭网格，再从 Dock 打开 Apps 即可刷新。

macOS 会把自定义图标保存为应用包的 Finder 元数据，这会影响 `codesign --strict` 校验。若系统限制修改，可以在「系统设置 → 隐私与安全性 → 应用管理」检查权限。卸载皮肤管理器前，请先关闭开关以还原 Finder 图标。

Windows 桌面端（DSH 0.1.7+）的设置页会多出「桌面图标」卡片，默认关闭。开启后，管理器把目标为当前 `DeepSeek Harness.exe` 的桌面、开始菜单和任务栏固定快捷方式的 `IconLocation` 指向当前皮肤的 ICO；运行中的任务栏按钮经开始菜单快捷方式解析图标，因此会一并刷新。开始菜单有自己的图标缓存，只会重新读取它看到被移除再加回的快捷方式，所以改写后会把开始菜单快捷方式短暂改名再改回；中途中断时，下次扫描会自动恢复。

任务栏缩略图和 Alt+Tab 显示的是窗口自身的图标。插件运行在桌面宿主的 Node 子进程里，调不到 Electron 主进程，所以开关打开且当前是皮肤时，会常驻一个隐藏的 PowerShell 小进程：它通过 `WM_SETICON` 给桌面主进程的顶层窗口设置图标，后来新开的窗口也会补上。以下情况它会还原原图标并退出：关闭开关、切回官方默认、管理器插件被释放。宿主进程异常退出时它会被一起结束，窗口图标可能暂时显示为空，宿主重启后会重新设置。

- 皮肤在 `skin.json` 中用包内相对路径声明 `desktopIcon`（如 `"assets/icons/delighted.ico"`）。没有声明的皮肤和「官方默认」都会还原快捷方式。
- ICO 会先复制到 `<DSH_HOME>/skin-manager/desktop-icons/`，按内容哈希命名，卸载皮肤不会留下指向缺失文件的快捷方式。每个快捷方式改写前的图标记在 `<DSH_HOME>/skin-manager/desktop-icon.json`；还原只作用于仍显示本管理器所写图标的快捷方式，已被他人改过的保持原样。
- 退出 DSH 不会还原，桌面图标会保留皮肤外观。DSH 更新重装快捷方式后，下次启动会自动再次套用。要彻底还原，请先在此关闭开关，再卸载管理器。
- 所有用户共享的快捷方式（`C:\ProgramData\...`、公共桌面）需要管理员权限，改写失败时会在卡片中提示，不影响其他快捷方式。
- 快捷方式通过系统自带的 Windows PowerShell 5.1（`WScript.Shell` 与 `SHChangeNotify`）读写；开关关闭且没有待还原记录时，启动不会调用 PowerShell。
