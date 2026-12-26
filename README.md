# 哈基米佞臣主题（Hagemi Ningchen Theme）

为 **Google Antigravity 桌面端** 打造的紫禁城清晨早朝暗色主题：**皇帝龙椅第一视角太和殿早朝背景** + **双固定盘龙柱 & 和玺彩画顶栏** + **护眼羽化暗朱红阅读纱幕** + **行内代码暗金胶囊** + **柔化古宣黄云龙圣旨输入框** + **霞鹜文楷 Regular 排版** + **全套中文朝廷词条** + **Swarm 侧边栏六朝大臣像素哈基米 & 朱漆鎏金配色**。

---

## 效果预览

![哈基米佞臣主题预览](docs/preview.jpg)

> **更多截图预留位（建议后续补充）：**
> - `docs/preview-home.jpg`：主页清晨太和殿早朝效果
> - `docs/preview-chat.jpg`：聊天页羽化纱幕 + 行内代码胶囊 + 古宣黄圣旨输入框效果
> - `docs/preview-swarm.jpg`：Swarm 侧边栏六朝大臣像素哈基米蜂巢图效果

---

## 环境要求

- **仅需 Python 3.10+**（安装脚本 `chrome/install.py` **纯标准库实现，零第三方依赖、免 Node.js / npm 构建**）
- 仓库内已内置预打包的 `chrome/palace-chrome.bundle.js`、`assets/home.jpg`、`assets/chat.jpg`、`assets/swarm/*.png` 等全部运行时资源，克隆后即可直接安装
- **推荐可选字体**：免管理员安装开源中文字体 [霞鹜文楷（LXGW WenKai Regular & Medium）](https://github.com/lxgw/LxgwWenKai/releases) 以获得最佳书卷感显示效果

---

## 傻瓜式 3 步安装

1. **克隆仓库**
   ```bash
   git clone https://github.com/AGoge9/hagemi-ningchen-theme.git
   cd hagemi-ningchen-theme
   ```
2. **完全退出 Antigravity**（注意检查系统托盘后台图标是否已彻底退出）
3. **运行一键安装脚本**
   ```bash
   python chrome/install.py --install
   ```
   安装脚本会自动完成：
   - 将原生主题预设、早朝壁纸、6 张六朝哈基米精灵图与预打包 `palace-chrome.bundle.js` 部署至 `~/.gemini/config/plugins/hagemi-palace-theme/`；
   - 首次修改前自动将未改动的原版 `app.asar` 备份至 `~/.gemini/antigravity/hagemi-palace-backups/`（已有同版本备份时不会覆盖）；
   - 在 `app.asar` 的主入口末尾挂载极简幂等 loader（仅对本地主窗口 `127.0.0.1:<port>` 与限定协议的 Swarm / sidecar 子框架生效，绝不注入无关外部网页）。
4. **重新打开 Antigravity**
   - 进入 **Settings（内府） → Appearance → Preset**，选择 **`Hagemi Palace`** 即可生效。
   - **快捷开关**：点击右下角 **`御`** 印章左键开关皮肤与中文文案，**右键切换柔化古宣黄圣旨 / 玄金暗色御旨**。

> 如果你只想安装原生配色与早朝壁纸、不想改动 `app.asar`，可改用零侵入命令：`python chrome/install.py --install-theme`（此模式下不包含双龙柱、圣旨输入框与 Swarm 侧边栏六朝哈基米注入）。

---

## 常用管理与卸载命令

| 命令 | 说明 |
| :--- | :--- |
| `python chrome/install.py --status` | 只读检查插件、6 张精灵图、`app.asar` loader 与原版备份状态（别名 `--check`） |
| `python chrome/install.py --install` | 一键安装 / 幂等更新（重复运行不会叠加注入代码） |
| `python chrome/install.py --restore` | 还原未修改的原版 `app.asar`（保留主题插件文件） |
| `python chrome/install.py --uninstall` | 还原原版 `app.asar` **并彻底删除**已安装的主题插件目录 |
| `python chrome/install.py --dry-run test.asar` | 仅打包到临时副本验证，不修改实际 `app.asar` |

---

## 更新后重装与常见问题

- **Antigravity 官方升级后皮肤失效怎么办？**
  官方升级会覆盖 `app.asar`，只需**完全退出客户端后重新运行一次** `python chrome/install.py --install` 即可（脚本会自动按新版本号另存一份干净备份）。
- **安装路径不在默认位置？**
  支持手动指定安装目录或 `app.asar` 文件路径：
  ```bash
  python chrome/install.py --install --app-dir "D:\MyApps\Antigravity"
  # 或者直接指定 app.asar：
  python chrome/install.py --install --asar "D:\MyApps\Antigravity\resources\app.asar"
  ```
- **提示文件被占用 / 正在运行？**
  请确认任务管理器里没有残留的 `Antigravity.exe` 进程，或暂时关闭杀毒软件对 `app.asar` 的实时锁定后再重试。
- **Swarm 侧边栏仍是小蜜蜂？**
  先运行 `python chrome/install.py --status` 确认输出里 `subframe_hook=True` 与 `Swarm sprites : 6/6 PNGs`；若仍为 `False`，请退出客户端后重新执行 `--install`。

---

## 开发者说明（普通用户可忽略）

如果修改了 `chrome/palace-chrome.js` 或 `assets/` 下的图片，可通过 `chrome/pack.py` 重新生成自包含的 `chrome/palace-chrome.bundle.js`（仅此打包步骤需要 Pillow）：

```bash
pip install pillow
python chrome/pack.py
```

---

## 免责声明与协议

- **免责声明**：本仓库**仅包含自制主题配色、原创/二创美术素材与极简本地注入脚本，不包含也不分发任何修改后的 `app.asar`、`builtin/` 或其他 Antigravity 官方闭源文件**。
- **代码协议**：[MIT License](LICENSE)
- **角色美术致谢**：哈基米（Hagemi）角色灵感源自 KCFindstr 的 [hagemi-pet-agy](https://github.com/KCFindstr/hagemi-pet-agy)（**CC-BY-NC-SA-4.0**，详情见 [NOTICE.md](NOTICE.md)）。
