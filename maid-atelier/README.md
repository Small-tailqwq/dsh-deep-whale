# maid-atelier · 深海女仆工坊

A DeepSeek Harness (DSH) skin plugin: two whale maids, navy lace and a chibi sidebar, in light and dark themes.

| 亮色 | 暗色 |
|---|---|
| ![深海女仆工坊亮色模式](https://raw.githubusercontent.com/Small-tailqwq/dsh-deep-whale/main/maid-atelier/preview/light.webp) | ![深海女仆工坊暗色模式](https://raw.githubusercontent.com/Small-tailqwq/dsh-deep-whale/main/maid-atelier/preview/dark.webp) |

DSH 的女仆工坊皮肤：两位鲸鱼娘女仆站在对话区两侧，配深海蓝蕾丝和 Q 版侧栏。

## 特性

- 宫殿背景随亮色、暗色主题切换，立绘和背景跟着对话区缩放，不遮挡聊天内容。
- 对话区放得下时显示两位女仆，放不下时只留所选模型对应的那位：Pro 在左，Flash 在右，其他模型随机一位。手机宽度下始终只显示一位。
- 界面换成深海蓝、陶瓷白和柔金配色，侧栏、输入框和弹窗都有对应装饰。
- 启动时如果有插件加载失败，错误页也会换上女仆立绘。皮肤自身没能加载时，显示的是官方错误页。
- 图片随包安装，不加载远程资源。
- 只改外观，不影响模型请求；停用后界面恢复原样。

## 可调选项

安装皮肤管理器后，在「设置 → 皮肤管理」中调整：

- **立绘**：显示或隐藏、只显示所选模型的女仆、定时隐藏
- **外观**：浅色背景亮度、简洁过程行、对话字体
- **侧栏**：侧栏花边、工作区横幅高度、侧栏字体。想多显示几个会话，可以关掉花边、调低横幅。
- **输入框**：始终显示、上滚时隐藏、只在底部显示，或空闲时收起为胶囊

## 安装

> 若已安装 `@linxin666/dsh-web-all`（dsh-web），请从 dsh-web 自带的皮肤中心/安装入口安装其适配版 `maid-atelier` 与 `orca-link`，不要执行下面的 standalone 安装命令。两种发行方式的组件与样式契约不同，不能在同一 profile 中叠装。

推荐连同皮肤管理器一起，从 npm 安装：

```sh
dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-deep-whale-manager@0.4.0-alpha.1' && dsh plugin --profile web add '@smalltailqwq/dsh-client-ui-skin-maid-atelier@0.4.0-alpha.1'
```

支持 DSH 0.4.0-alpha.1 至 0.4.0 正式版，已在 0.4.0-alpha.1 上验证。DSH 0.3 请安装 `0.3.0-rc.2`。桌面版安装、从 GitHub 安装、更新与排错见[仓库 README](https://github.com/Small-tailqwq/dsh-deep-whale#readme)（[English](https://github.com/Small-tailqwq/dsh-deep-whale/blob/main/README.en.md)）。

首次安装后重启一次 DSH，然后在「设置 → 皮肤管理」中选择「深海女仆工坊」。之后切换皮肤不用再重启。

## 网页与应用图标

标签页在每次加载皮肤模块时从三种表情中随机选择图标，本次加载内保持不变。安装为 Web App 时固定使用托腮图，任务栏图标由浏览器和系统据此生成；已安装或已固定的应用可能需要重新安装或固定才能更新。关闭女仆皮肤时恢复宿主的 favicon 和 manifest 声明。

Windows 快捷方式可下载独立 ICO：[困困](assets/icons/sleepy.ico)、[托腮](assets/icons/delighted.ico)、[认真](assets/icons/determined.ico)。每份包含 16、24、32、48、64、128、256 像素尺寸。

## 素材来源与许可

本皮肤代码采用 **MIT**；全部美术资源（包括 AI 生成及加工的图片）**禁止商业性使用**，保留相应权利人的版权及既有 **CC BY-NC-SA 4.0** 授权（署名、非商业、相同方式共享）。随包分发的图片同样遵守美术许可。

皮肤素材为衍生创作,署名链(详见 `NOTICE`):

1. **一创 上善**（[Pixiv](https://www.pixiv.net/users/62155430) · [Bilibili：上善无形](https://b23.tv/8h5L4xz)）—— 鲸鱼娘角色形象原作者
2. **二创 ZipZipPipe**（[Pixiv](https://www.pixiv.net/users/18604994) · [Bilibili：ZipZipPipe](https://b23.tv/Pnw6nG8)）—— 在其形象上加入 DeepSeek 元素的女仆鲸鱼娘二次设计(生成模型 GPT Image 2)
3. **三创(本皮肤)Small-tailqwq** —— DeepSeek 元素再设计

许可范围与 MIT 正文见 [LICENSE](LICENSE)，美术许可正文见 [LICENSE-ARTWORK](LICENSE-ARTWORK)，署名链见 [NOTICE](NOTICE)。

## 开发与构建

构建预设源自 [zhu1090093659/dsh-web-ui](https://github.com/zhu1090093659/dsh-web-ui)(作者:Solitude)，当前皮肤在本仓库维护。在本皮肤目录执行：

```sh
npm run build       # 校验静态图片、构建两端 JS、生成指纹
npm test            # 行为测试
```

PNG/WebP 以原字节随包分发，通过宿主同源资源路由加载。升级时需同步 `lib/`、`assets/runtime/` 与 `skin.build.json`；仅替换客户端文件会缺少图片服务。

## 许可

许可范围与 MIT 正文见 [LICENSE](LICENSE)，美术许可正文见 [LICENSE-ARTWORK](LICENSE-ARTWORK)，署名链见 [NOTICE](NOTICE)。
