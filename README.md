# 哈基米佞臣主题（Hagemi Ningchen Theme）

为 **Google Antigravity App（桌面端 2.43.x）** 打造的紫禁城大朝会暗色主题：**皇帝龙椅第一视角** + **左右对称双盘龙柱** + **和玺彩画顶栏** + **明黄云龙织锦圣旨输入框** + **霞鹜文楷字体** + **全套中文朝廷界面与模型译名（氦基米 / 氖基米 / 碳基米 / 氢基米 / 内阁 / 高人）**。

> 本仓库**绝不分发任何修改过的 `app.asar` 二进制文件**，所有代码均为纯明文可审计脚本。

---

## 一键安装（发给 AGY 下列信息）

把下面整段直接发给 Antigravity 即可：

```text
请帮我安装 GitHub 仓库 https://github.com/AGoge9/hagemi-ningchen-theme 的「哈基米佞臣主题」：
1. 将仓库克隆到临时目录，运行 python chrome/install.py --install-theme 安装原生主题插件与 chrome/palace-chrome.bundle.js 到 ~/.gemini/config/plugins/hagemi-palace-theme/。
2. 下载并免管理员安装开源字体霞鹜文楷（LXGW WenKai Regular & Medium，官方 release：https://github.com/lxgw/LxgwWenKai/releases）。
3. 告诉我：完全退出 Antigravity 后在外部 PowerShell 运行 python chrome/install.py --install（会自动备份原版 app.asar 并挂载极简 loader，以后每次打开客户端自动自带双龙柱、圣旨输入框、霞鹜文楷与中文朝廷词条；如需卸载还原运行 --restore），然后重启并在 Settings > Appearance > Preset 选择 Hagemi Palace。
```

---

## 手动安装与卸载

```powershell
git clone https://github.com/AGoge9/hagemi-ningchen-theme.git
cd hagemi-ningchen-theme

# 1. 检查当前状态（只读）
python chrome/install.py --check

# 2. 仅安装原生主题插件（零侵入，含配色 + 龙椅第一视角壁纸 + 奏折边饰）
python chrome/install.py --install-theme

# 3. 启用永久自动生效的完整版（双龙柱 + 圣旨 + 霞鹜文楷 + 中文界面）
#    *需先完全退出 Antigravity*
python chrome/install.py --install

# 4. 一键还原官方原版 app.asar（*需先完全退出 Antigravity*）
python chrome/install.py --restore
```

> 官方客户端大版本升级后会覆写 `app.asar`，升级后重跑一次 `python chrome/install.py --install` 即可恢复。

---

## 快捷控制

- **左键点右下角 `御` 印章**：一键开关朝会皮肤与中文朝廷文案
- **右键点右下角 `御` 印章**：切换 **明黄圣旨 / 玄金御旨**
- DevTools Console（可选）：
  - `__PALACE__.font('kai' | 'hei' | 'song')`（御览楷体 / 人文黑体 / 书卷宋体）
  - `__PALACE__.lang('zh' | 'orig')`（中文朝廷词条 / 原版英文）

---

## 协议与致谢
- 代码：**MIT License**（见 [LICENSE](LICENSE)）
- 哈基米角色美术灵感：源自 KCFindstr 的 [hagemi-pet-agy](https://github.com/KCFindstr/hagemi-pet-agy)（**CC-BY-NC-SA-4.0**，见 [NOTICE.md](NOTICE.md)）
