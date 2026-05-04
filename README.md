# typescript-ink-context-menu-demo

## 简介

这个 Demo 用 `TypeScript + Ink` 做一个终端交互界面。

重点演示两件事：

- 列表里先聚焦某一项
- 按快捷键后，在屏幕中间弹出一个 modal 风格的 context menu

## 快速开始

### 环境要求

- Node.js >= 20
- pnpm >= 10

### 运行

```bash
pnpm install
pnpm start
```

## 交互方式

```text
Up / Down  移动列表焦点
m          为当前项打开 context menu
Enter      打开 menu，或执行当前 menu action
Esc        关闭 menu
q          退出 demo
```

## 概念讲解

### 列表焦点

```tsx
if (key.upArrow) {
  setFocusedItemIndex((current) =>
    current === 0 ? demoItems.length - 1 : current - 1,
  )
}
```

这里用状态保存当前聚焦行。用户按方向键时，只更新索引。

### context menu 的打开方式

```tsx
if (input === 'm' || key.return) {
  openMenu()
}
```

当前行先作为 anchor。再把 `isMenuOpen` 设成 `true`，让 menu 出现。

### modal 风格弹层

```tsx
{isMenuOpen ? (
  <Box justifyContent="center" marginTop={modalMarginTop}>
    <Box borderStyle="single" flexDirection="column">
      ...
    </Box>
  </Box>
) : null}
```

这里不是浏览器里的绝对定位，而是终端里用 `Box` 居中模拟 modal 效果。

### menu 内部导航

```tsx
if (isMenuOpen && key.downArrow) {
  setFocusedActionIndex((current) =>
    current === menuActions.length - 1 ? 0 : current + 1,
  )
}
```

menu 打开后，方向键不再控制列表，转而控制 menu 里的 action。

## 完整示例

```tsx
import {Box, Text, render, useApp, useInput, useWindowSize} from 'ink'
import {type FC, useState} from 'react'

const demoItems = [
  {id: 'task-1', label: 'Build release bundle', detail: 'Artifacts ready to publish'},
  {id: 'task-2', label: 'Deploy staging', detail: 'Smoke test after upload'},
]

const menuActions = [
  {id: 'open', label: 'Open details', description: 'Inspect the selected item'},
  {id: 'rename', label: 'Rename item', description: 'Pretend to edit the label'},
]

export const App: FC = () => {
  const {exit} = useApp()
  const [focusedItemIndex, setFocusedItemIndex] = useState(0)
  const [focusedActionIndex, setFocusedActionIndex] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const {columns: stdoutWidth, rows: stdoutHeight} = useWindowSize()

  const focusedItem = demoItems[focusedItemIndex]
  const modalWidth = Math.max(36, Math.min(72, stdoutWidth - 4))
  const modalMarginTop = Math.max(1, Math.floor(stdoutHeight / 6))

  useInput((input, key) => {
    if (input === 'q') {
      exit()
      return
    }

    if (isMenuOpen) {
      if (key.downArrow) {
        setFocusedActionIndex((current) =>
          current === menuActions.length - 1 ? 0 : current + 1,
        )
      }

      if (key.escape) {
        setIsMenuOpen(false)
      }

      return
    }

    if (input === 'm' || key.return) {
      setFocusedActionIndex(0)
      setIsMenuOpen(true)
    }
  })

  return (
    <Box flexDirection="column" paddingX={1}>
      <Text>Anchor item: {focusedItem.label}</Text>
      {isMenuOpen ? (
        <Box justifyContent="center" marginTop={modalMarginTop}>
          <Box borderStyle="single" paddingX={2} width={modalWidth}>
            <Text>Context menu</Text>
          </Box>
        </Box>
      ) : null}
    </Box>
  )
}

render(<App />)
```

## 注意事项

- `Ink` 是 React 风格终端 UI，不是浏览器 DOM
- 所谓 context menu 的“放在某一项后”，这里保留了 anchor item 概念
- 真正显示时，用居中的 modal 方式更稳定，也更像命令面板

## 完整讲解

这个 Demo 的核心不是“右键菜单”，而是“当前选中项 + 快捷键 + 弹层菜单”这组三件事。

第一步，先让列表里永远有一个焦点项。这样用户不需要鼠标，也不需要坐标，方向键就能选中目标。

第二步，按 `m` 或 `Enter` 时，不直接执行命令，而是把当前项记成 context anchor，然后打开 menu。这样 menu 里的动作天然知道“自己是为哪一项服务的”。

第三步，menu 打开后，键盘事件切换作用域。原来 Up/Down 控制列表，现在改成控制 menu action。`Esc` 关闭 menu，`Enter` 执行动作。这就是典型 modal 行为。

终端里没有浏览器那种真正的浮层定位，所以这里用屏幕中间的弹框来模拟 context menu。视觉上像 modal，语义上仍然是某一行对应的上下文菜单。这样 impl 更简单，也更稳。
