# GameFlow — AI驱动的游戏开发可视化蓝图编辑器

GameFlow 是一个基于 React Flow 的可视化节点编辑器，用于在游戏开发过程中通过拖拽建立不同类型的卡片（配置表、资源、代码等）及其关联关系，并导出 AI 可理解的中间表示（IR）文件，让 AI 自动生成代码。

![GameFlow](https://img.shields.io/badge/GameFlow-MVP-blue?style=flat-square)

## ✨ 功能特性

### 四种自定义节点类型

| 节点 | 图标 | 颜色 | 用途 |
|------|------|------|------|
| 📋 **DataTable** | 配置表 | 🟢 绿色 | 定义游戏数据结构（字段名/类型/默认值/约束） |
| 🎨 **Asset** | 资源 | 🟠 橙色 | 引用模型、贴图、音效、动画、UI 等资源 |
| ⚡ **Logic** | 逻辑 | 🔵 蓝色 | 事件、条件、动作、流程控制节点 |
| 🏗️ **System** | 系统 | 🟣 紫色 | 游戏子系统及其公开接口 |

### 四种连线类型

- **数据流**（实线，紫蓝色）— 数据传递
- **依赖关系**（虚线，琥珀色）— 模块依赖
- **引用关系**（点线，绿色）— 资源引用
- **事件触发**（动画线，红色）— 事件连接

### 侧边栏面板

- **📦 节点面板** — 一键添加各类节点
- **⚙️ 属性面板** — 选中节点后编辑所有属性
- **📑 大纲面板** — 按类型分组显示所有节点

### 工具栏

- ↩️ 撤销 / ↪️ 重做（最多50步历史）
- 🔍 缩放控制 / ⊡ 适配视图 / 📐 自动布局
- 📄 导出 YAML / 📋 导出 JSON
- 📂 导入项目
- 🤖 **AI 生成** — 生成完整的 AI Prompt，可直接用于代码生成

### IR 导出格式

导出为 AI 可理解的 YAML/JSON 结构：

```yaml
project:
  name: "SimpleRPG"
  version: "1.0"
nodes:
  - id: "enemy_config"
    type: "dataTable"
    label: "EnemyConfig"
    fields:
      - { name: "hp", type: "int", default: "100" }
      - { name: "model", type: "ref<Asset>" }
edges:
  - { from: "enemy_config", to: "battle_system", type: "data_flow" }
```

### 预置示例

应用启动时自动加载 **"简单RPG战斗系统"** 示例蓝图，包含：

- 📋 EnemyConfig（敌人配置表）
- 📋 ItemConfig（道具配置表）
- 🎨 EnemyModel / BattleSFX / BattleUI（资源节点）
- ⚡ OnBattleStart / CheckHP / AttackAction（逻辑节点）
- 🏗️ BattleSystem / InventorySystem（系统节点）
- 10条连线展示所有连线类型

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装和运行

```bash
# 进入项目目录
cd gameflow

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

浏览器访问 `http://localhost:5173` 即可使用。

### 构建生产版本

```bash
npm run build
```

产物在 `dist/` 目录下。

## 🛠️ 技术栈

- **React 18** + **TypeScript** — UI框架
- **Vite** — 构建工具
- **React Flow (reactflow)** — 节点编辑器核心
- **Tailwind CSS** — 样式（暗色主题）
- **Zustand** — 状态管理
- **YAML (yaml)** — IR导出
- **JSZip** — 预留打包支持
- **file-saver** — 预留文件保存支持

## 📁 项目结构

```
gameflow/
├── src/
│   ├── components/
│   │   ├── nodes/           # 四种自定义节点
│   │   │   ├── DataTableNode.tsx
│   │   │   ├── AssetNode.tsx
│   │   │   ├── LogicNode.tsx
│   │   │   └── SystemNode.tsx
│   │   ├── edges/           # 自定义连线
│   │   │   └── CustomEdge.tsx
│   │   ├── panels/          # 侧边栏面板
│   │   │   ├── NodePanel.tsx
│   │   │   ├── PropertiesPanel.tsx
│   │   │   └── OutlinePanel.tsx
│   │   └── toolbar/         # 工具栏
│   │       └── Toolbar.tsx
│   ├── store/               # Zustand 状态管理
│   │   └── index.ts
│   ├── types/               # TypeScript 类型定义
│   │   └── index.ts
│   ├── utils/               # 工具函数
│   │   ├── irExporter.ts    # IR 导出 & AI Prompt 生成
│   │   ├── exporter.ts      # YAML/JSON 导出
│   │   └── importer.ts      # 项目导入
│   ├── templates/           # 示例模板
│   │   └── rpgBattle.ts
│   ├── App.tsx              # 主应用
│   ├── main.tsx             # 入口
│   └── index.css            # 全局样式
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── package.json
└── README.md
```

## 🎮 使用说明

1. **添加节点**：点击左侧「📦 节点」面板中的卡片
2. **编辑属性**：点击画布上的节点，左侧自动切换到「⚙️ 属性」面板
3. **创建连线**：从节点的右侧引脚（●）拖拽到另一个节点的左侧引脚
4. **查看大纲**：点击「📑 大纲」查看所有节点分类列表
5. **删除节点**：选中节点后按 Delete/Backspace 键，或在属性面板点击删除
6. **导出 IR**：点击工具栏的「📄 YAML」或「📋 JSON」导出蓝图
7. **AI 生成**：点击「🤖 AI 生成」查看生成的 Prompt，可复制到 AI 工具中使用

## 📝 License

MIT
