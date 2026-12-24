# 哈基米佞臣主题（Hagemi Ningchen Theme）

为 **Google Antigravity App（桌面端 2.43.x）** 打造的紫禁城大朝会暗色主题（原生主题配色与三层壁纸 + 可选双盘龙柱 / 和玺彩画顶栏 / 明黄圣旨输入框 / 中文朝廷文案 / 霞鹜文楷字体）。

---

## 一键安装（发给 AGY 下列信息）

把下面整段直接发给 Antigravity 即可：

```text
请帮我安装 GitHub 仓库 https://github.com/AGoge9/hagemi-ningchen-theme 的「哈基米佞臣主题」：
1. 将仓库克隆到临时目录，运行 python chrome/install.py --install-theme 安装原生主题插件到 ~/.gemini/config/plugins/hagemi-palace-theme/，然后提示我在 Settings > Appearance > Preset 选择 Hagemi Palace。
2. 帮我安装开源中文字体霞鹜文楷（LXGW WenKai Regular & Medium，官方 release：https://github.com/lxgw/LxgwWenKai/releases）。
3. 告诉我如何用 --remote-debugging-port=9222 预览 chrome/palace-chrome.bundle.js（可选启用双盘龙柱、和玺彩画顶栏、明黄圣旨输入框和中文朝廷词条）。不要修改或分发官方 app.asar。
```

---

## 手动安装（不想让 AGY 代劳时）

仅安装原生主题插件（零侵入，升级不丢）：

```powershell
git clone https://github.com/AGoge9/hagemi-ningchen-theme.git
cd hagemi-ningchen-theme
python chrome/install.py --install-theme
```

随后在 **Settings > Appearance > Preset** 选择 **`Hagemi Palace`**。

---

## 可选：启用完整「双龙柱 + 明黄圣旨 + 中文界面」热预览

> 仅在本地 DevTools 临时注入，`Ctrl+R` 刷新即还原，不改动 `app.asar`。

1. 完全退出 Antigravity，带调试端口重开（Windows PowerShell）：
   ```powershell
   & "$env:LOCALAPPDATA\Programs\antigravity\Antigravity.exe" --remote-debugging-port=9222
   ```
2. Chrome/Edge 访问 `chrome://inspect/#devices` → 勾选 `Discover network targets` 并添加 `localhost:9222` → 点 Antigravity 目标的 **inspect**。
3. 复制脚本到剪贴板并贴进 DevTools **Console** 回车：
   ```powershell
   Get-Content -Raw -Encoding UTF8 "chrome\palace-chrome.bundle.js" | Set-Clipboard
   ```

常用控制：
- **左键点右下角 `御` 印章**：开关朝会皮肤与中文文案
- **右键点右下角 `御` 印章**：切换 **明黄圣旨 / 玄金御旨**
- Console：`__PALACE__.font('kai' | 'hei' | 'song')`、`__PALACE__.lang('zh' | 'orig')`

---

## 协议与致谢
- 代码：**MIT License**（见 [LICENSE](LICENSE)）
- 哈基米角色美术灵感：源自 KCFindstr 的 [hagemi-pet-agy](https://github.com/KCFindstr/hagemi-pet-agy)（**CC-BY-NC-SA-4.0**，见 [NOTICE.md](NOTICE.md)）
