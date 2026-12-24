# 哈基米佞臣主题（Hagemi Ningchen Theme）

为 **Google Antigravity App（桌面端 2.43.x）** 打造的紫禁城大朝会暗色主题，采用**双层结构**：

1. **官方原生主题插件（零侵入、开箱即用、升级不丢）**：故宫朱漆红金配色 + **皇帝龙椅第一视角**首页壁纸 + 左侧大丞相会话背景 + 金朱奏折阅读栏边饰。
2. **可选紫禁城壳层增强（`chrome/`）**：左右对称**立体浮雕盘龙金柱** + 顶栏**和玺彩画额枋** + **明黄云龙织锦圣旨输入框**（厚锦缎圆筒、乌木轴头、双宝印水印、竖排「聖旨」、朱红方印发送钮）+ 顶栏 **`御` 印章开关** + **可逆中文朝廷界面文案 & 三套中文字体切换**。

> 本仓库**绝不分发任何修改过的 `app.asar` 二进制文件**，所有代码均为纯明文可审计脚本。

---

## 效果预览

### 1. 首页：皇帝龙椅第一视角大朝会（原生主题即有）
![Home Dragon Throne POV](docs/home-preview.jpg)

### 2. 对话页：双盘龙柱 + 和玺彩画顶栏 + 明黄圣旨输入框（已脱敏）
![Palace Chrome Preview](docs/chrome-preview.jpg)

---

## 安装方式一：仅安装原生主题插件（推荐，零风险）

```powershell
python chrome/install.py --install-theme
```

或在 **Settings > Appearance > Preset** 中选择 **Hagemi Palace**。包含：
- 朱漆暗红侧栏 `#2a1115` / 红檀卡片 `#36171b` / 鎏金主色 `#f0c45e`（正文对比度 `13.72:1 – 15.89:1`）
- `assets/home.jpg`（龙椅御案第一视角，哈基米立于御阶右侧献策）
- `assets/chat.jpg`（左侧哈基米 + 中央柔化阅读暗幕）
- `assets/chat-column.svg`（外金内朱奏折边饰 + 猫耳/四角星朱红方印）

---

## 安装方式二：启用完整「龙柱 + 圣旨 + 中文界面」增强（热预览）

> 适配版本：Antigravity App `2.43.1+44.9.1`。刷新窗口（`Ctrl+R`）即可完全还原。

1. 完全退出 Antigravity，带远程调试端口重开（Windows PowerShell）：
   ```powershell
   & "$env:LOCALAPPDATA\Programs\antigravity\Antigravity.exe" --remote-debugging-port=9222
   ```
2. 在 Chrome/Edge 打开 `chrome://inspect/#devices`，勾选 `Discover network targets` 并确认含 `localhost:9222`，点 Antigravity 目标的 **inspect**。
3. 复制内嵌版脚本到剪贴板（如修改了素材请先运行 `python chrome/pack.py`）：
   ```powershell
   Get-Content -Raw -Encoding UTF8 "chrome\palace-chrome.bundle.js" | Set-Clipboard
   ```
4. 在 DevTools **Console** 中 `Ctrl+V` 回车即生效。

---

## 快捷控制与中文字体切换

- 顶栏朱红小印 **`御`**：
  - **左键**：一键在「朝会皮肤 + 中文朝廷文案」与「原版界面」间切换；
  - **右键**：一键在「**明黄圣旨**」与「**玄金御旨**」间切换。
- Console API：
  ```js
  __PALACE__.on()              // 开启
  __PALACE__.off()             // 关闭并恢复原版 UI 与英文文案
  __PALACE__.edict('yellow')   // 明黄圣旨 / 'dark' 玄金御旨
  __PALACE__.lang('zh')        // 开启中文朝廷文案 / 'orig' 恢复原版文案
  __PALACE__.font('hei')       // 人文黑体（推荐日常阅读，优先霞鹜文楷屏显/MiSans/鸿蒙/苹方/雅黑）
  __PALACE__.font('song')      // 书卷宋体（思源宋体/宋体，古籍奏折感）
  __PALACE__.font('kai')       // 御览楷体（霞鹜文楷/楷体，书法朝会感）
  ```

> 提示：若希望界面和圣旨达到最佳中文字体质感，推荐本机自备开源字体 **霞鹜文楷（LXGW WenKai）** 或 **思源宋体**；未安装时会自动优雅回退到系统内置楷体/微软雅黑。

---

## v1.0 更新内容
- 修复发送按钮朱红方印内图标过暗的问题（强制米金亮色 `#fae6b8`）。
- 修复明黄圣旨底纹上 `tok/s` 等统计文字发白看不清的问题（强制浓墨色 `#241206`）。
- 放宽圣旨底部留白，工具栏更舒展。
- 新增可逆中文朝廷界面词条（`新开早朝`、`钦天监`、`百工司`、`奏折汇总`、`批阅`、`密奏`、`部臣` 等）与三套中文字体实时切换。
- 修复 `御` 印章被 Electron 标题栏拖拽区拦截无法点击的问题（`-webkit-app-region: no-drag`）。

---

## 仓库结构

```text
hagemi-palace-theme/
├─ plugin.json                 # 官方原生插件清单
├─ themes/hagemi-palace.json   # 配色与三层壁纸定义
├─ assets/                     # home.jpg / chat.jpg / chat-column.svg / dragon-pillar.jpg / edict-silk.jpg
├─ chrome/
│  ├─ palace-chrome.js         # 源码（纯 ASCII + \uXXXX 转义）
│  ├─ palace-chrome.bundle.js  # 已内嵌高清纹理的单文件预览版
│  ├─ pack.py                  # 一键压缩并重新内嵌纹理
│  └─ install.py               # 跨平台状态检查与原生主题安装脚本
├─ docs/                       # 预览图（已做隐私脱敏）
├─ LICENSE                     # MIT (代码)
└─ NOTICE.md                   # 美术与哈基米二创署名 (CC-BY-NC-SA-4.0)
```

---

## 致谢与协议
- **代码**：MIT License（详见 [LICENSE](LICENSE)）
- **哈基米角色灵感**：源自 KCFindstr 的 [hagemi-pet-agy](https://github.com/KCFindstr/hagemi-pet-agy)（美术协议 `CC-BY-NC-SA-4.0`，详见 [NOTICE.md](NOTICE.md)）
