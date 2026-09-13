# 《比奇堡保卫战》Godot 技术架构

## 1. 技术选型
- 引擎：Godot 4.7.1
- 脚本：GDScript 2.0
- 渲染：Godot CanvasItem 2D 渲染器
- 资源：SVG 矢量纹理、程序化粒子与主题样式
- 目标分辨率：1440×900，`canvas_items` 拉伸
- 后端与数据库：无

## 2. 架构
```mermaid
flowchart TB
    A["Main 游戏控制器"] --> B["GameData 配置层"]
    A --> M["CampaignData 战役层"]
    A --> N["SaveData 存档层"]
    A --> C["GameBoard 场景与输入"]
    A --> D["GameUI 界面层"]
    A --> E["DefenderUnit 守卫实体"]
    A --> F["EnemyUnit 敌人实体"]
    A --> G["Projectile 投射物"]
    A --> H["CoinDrop 资源实体"]
    C --> I["程序化场景与视觉效果"]
    D --> J["SVG 头像与中文卡片"]
    E --> K["守卫 SVG 资源"]
    F --> L["敌人 SVG 资源"]
```

## 3. 工程结构
```text
/
├── project.godot
├── godot/
│   ├── scenes/
│   │   └── Main.tscn
│   ├── scripts/
│   │   ├── GameData.gd
│   │   ├── CampaignData.gd
│   │   ├── SaveData.gd
│   │   ├── Main.gd
│   │   ├── GameBoard.gd
│   │   ├── GameUI.gd
│   │   ├── DefenderUnit.gd
│   │   ├── EnemyUnit.gd
│   │   ├── Projectile.gd
│   │   └── CoinDrop.gd
│   ├── assets/generated/
│   │   ├── defenders/*.svg
│   │   ├── enemies/*.svg
│   │   └── ui/*.svg
│   ├── tools/generate_art_assets.gd
│   └── tests/test_game.gd
├── src/                     # 保留的网页版本
└── .trae/documents/
```

## 3.1 固定布局约束
- 顶部 `150px` 为木质 HUD：左侧资源计数器、中间动态显示已解锁守卫卡、右侧生命与操作区。
- 左侧建筑和五个防线装置占据战场入口，突破线紧邻第一列逻辑网格。
- 战场固定为 5 行 9 列；放置和碰撞仍读取 `GameData` 的逻辑坐标，但正常渲染不绘制列线或棋盘格。
- 右下角独立显示带阶段旗帜的关卡总进度。
- 不允许恢复左侧竖向卡栏、底部大卡槽或常驻单位血条。

## 4. 核心职责
| 模块 | 职责 |
|------|------|
| `GameData` | 16 名守卫、12 类海怪和地图基础配置 |
| `CampaignData` | 15 关解锁、教学、敌人池和波次配置 |
| `SaveData` | 关卡、守卫、图鉴和设置的本地持久化 |
| `Main` | 战役状态机、实体生命周期、战斗规则、资源和胜负判定 |
| `GameBoard` | 海底场景绘制、网格悬停、点击坐标映射、粒子与飘字 |
| `GameUI` | 冒险地图、HUD、动态角色卡、设置、图鉴、暂停和结算 |
| `DefenderUnit` | 守卫血量、攻击计时、SVG 外观与动画 |
| `EnemyUnit` | 敌人血量、护盾、移动模式、攻击状态与动画 |
| `Projectile` | 普通、穿透、范围、声浪和击退投射物 |
| `CoinDrop` | 自然与生产资源的下落、寿命、收集表现 |

## 5. 战斗数据流
```mermaid
sequenceDiagram
    participant Input as "玩家输入"
    participant Main as "Main"
    participant Defender as "DefenderUnit"
    participant Enemy as "EnemyUnit"
    participant Projectile as "Projectile"
    participant UI as "GameUI"
    Input->>Main: "选择角色 / 点击网格"
    Main->>Defender: "校验资源与冷却后创建"
    Main->>Enemy: "按波次创建"
    Defender->>Main: "请求攻击、控制或生产"
    Main->>Projectile: "创建投射物"
    Projectile->>Enemy: "伤害、减速、击退、范围或穿透"
    Enemy->>Defender: "接触或远程攻击"
    Main->>UI: "同步生命、资源、波次与冷却"
```

## 6. 可扩展能力模型
守卫能力通过 `ability` 字符串与配置参数组合：

```gdscript
{
    "id": "squidward",
    "ability": "pierce",
    "damage": 34.0,
    "attack_interval": 2.1,
    "hits": 2,
    "slow_duration": 2.2
}
```

敌人移动通过 `movement` 策略区分：
- `straight`：直线移动与接触攻击。
- `lane_shift`：中途切换相邻线路。
- `flying`：无视地面阻挡。
- `ranged`：在阻挡距离外攻击。
- `charge`：首次接敌前高速冲锋。
- `zigzag`：小体型曲线移动。

## 7. 美术替换接口
- 每个配置通过 `portrait` 指向 SVG 或未来的 PNG/WebP。
- 当前实体以 SVG `Sprite2D` 显示；替换为 `AnimatedSprite2D` 时无需改动战斗控制器。
- 推荐后续每个角色提供统一画布尺寸的精灵图集：`idle`、`attack`、`hurt`、`death`、`special`。
- 原点统一在脚底中心，角色逻辑碰撞和美术缩放分离。
- 特效使用独立 Canvas 绘制，未来可替换 `GPUParticles2D`。

## 8. 质量验证
- 资源生成脚本检查 20 个角色 SVG 是否完整。
- 数据测试检查 ID 唯一、费用与奖励倍数、波次引用合法。
- Godot headless 编辑器导入检查场景与脚本解析。
- Headless 冒烟测试创建主场景、开始游戏、放置单位并推进战斗。
- 人工验收开场、卡片、网格、暂停、重开与结算。
