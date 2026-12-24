<!-- dsh-agent-scaffold:v1 -->

# dsh-deep-whale

DSH（DeepSeek Harness）的两套皮肤和一个皮肤管理器，各自独立发布到 npm：

- `maid-atelier/`、`orca-link/`：皮肤。`src/client/` 在浏览器运行，`src/index.ts` 是 node 端。
- `skin-manager/`：皮肤的发现、切换与设置面板，不是皮肤，没有 `skin.json`。
- `shared/`：打包进各包的共用源码。改这里要重建并测试所有引用它的包。
- `scripts/`：构建、宿主对照与契约测试。

根目录没有 `package.json`，依赖按包安装：`npm ci --prefix <包> --ignore-scripts`。

## 验证

改动涉及的包：

```sh
npm --prefix <包> test
npm --prefix <包> run build
```

提交前在根目录运行，与 CI 一致：

```sh
node orca-link/node_modules/typescript/bin/tsc -p tsconfig.contracts.json
node --test scripts/*.test.mjs scripts/style-audit/*.test.mjs
```

改动宿主选择器、图标映射或测试夹具时，再对照官方源码。默认从 GitHub 拉取已记录版本的 tag，也可用 `--source <本地 DSH 仓库>`：

```sh
node scripts/host-fixtures.mjs
```

jsdom 不做布局和绘制。视觉、滚动、性能类改动没有在真实 DSH 里看过，就在结论里写明。

## 构建产物

- `lib/`、`skin.build.json`、`assets/runtime/manifest.json` 和 `*.generated.*` 都是提交入库的生成文件，不要手改。CI 会重新构建并比对。
- `skin.build.json` 的 `sourceCommit` 取构建时的 HEAD。先提交源码，再构建，产物单独提交为 `build(...)`。

## 问题归属

- 以同版本、同配置的官方界面为对照：官方正常、启用皮肤后异常，才在这里修；两边都有的问题归宿主或对应插件。
- 第三方插件或发行版改动官方 DOM 造成的冲突，不加专用选择器或例外。
- 只适配 peer 范围内的宿主，不为更旧的版本加回退。
- 判断宿主行为要看对应版本的源码。当前基线的版本和 commit 在 `.agents/dsh-scaffold.json`；本机安装的 DSH 或宿主 master 可能是别的版本。

## 皮肤代码

- 皮肤只负责展示：不改 DSH 的服务、事件或模型请求，不加载远程资源，不遮挡原生控件。
- 皮肤可以随时热切换。每个监听器、observer、定时器、动画帧、注入节点和属性都要能清理：先登记清理，再做可能失败的操作；清理时只还原本次激活改过的内容。
- `shared/style-compiler.ts` 在运行时把 `[class*='x']` 编译成精确类名，匹配的是完整的 CSS Modules 局部名，不是子串：`[class*='fish']` 匹配 `HASH_fish`，不匹配 `HASH_fishHitbox`。写选择器前先在宿主源码里确认局部名，并优先用 `data-*`、`data-slot`、`role` 等稳定属性。
- 避免在热路径上用 `:has()`；`body:has()` 会被契约测试拒绝。需要关系选择时，用 `relational-markers.ts` 投影标记属性。
- 输入框每次按键都会触发大量 DOM 变更。`MutationObserver` 要限定目标和属性，不要全量扫描；几何读取合并到动画帧里。
- 皮肤浮层的 `z-index` 低于 1000，宿主弹窗从 1000 起。祖先的层叠上下文会困住 `position: fixed` 的面板。
- 宿主 `#root` 写成 `[id='root']`，否则会被 CSS Modules 改名。

## 适配新的 DSH 版本

以下几处要一起改，契约测试和 `host-fixtures.mjs` 会检查一致性：

- 两套皮肤的 peer 范围 `@deepseek-ai/dsh`（`package.json` 与 `package-lock.json`）。超出范围的宿主会停用皮肤。
- 两份 `skin.json` 的 `dshCompatibility`，只记录实际验证过的 RC，格式 `x.y.zrcN`。
- `.agents/dsh-scaffold.json`、`orca-link/NOTICE`，以及 `orca-link/tests/fixtures/` 下的 `dsh-icons.json` 和 `conversation-width.json`：改好前两项后，由 `host-fixtures.mjs --ref <tag> --write` 更新。

删除图标映射或兼容代码前，确认 peer 范围内的每个宿主版本都已不需要它。

## 提交与发布

- 提交信息用英文 Conventional Commits，scope 用包名；跨包用 `skins`。
- 进入 `main` 的改动走 PR。推送、打 tag 和发布 npm 都要等维护者明确要求。
- 代码是 MIT，美术是 CC BY-NC-SA 4.0。增改美术或来源时，同步更新 `NOTICE` 与 `LICENSE-ARTWORK`。

## 本机笔记

`.agents/notes/` 和 `.agents/knowledge/` 若存在，是指向 `dsh-skin-template` 仓库的链接。诊断疑难问题或升级宿主前，先按症状搜索各自的 `INDEX.md`，只读命中的条目，并留意其中记录的版本。不要把它们提交到本仓库。
