import {Box, Text, render, useApp, useInput, useWindowSize} from 'ink'
import {type FC, useState} from 'react'

interface DemoItem {
  id: string
  label: string
  detail: string
}

interface MenuAction {
  id: string
  label: string
  description: string
}

const demoItems: DemoItem[] = [
  {id: 'task-1', label: 'Build release bundle', detail: 'Artifacts ready to publish'},
  {id: 'task-2', label: 'Deploy staging', detail: 'Smoke test after upload'},
  {id: 'task-3', label: 'Sync translations', detail: 'Pull latest locale strings'},
  {id: 'task-4', label: 'Archive changelog', detail: 'Move current notes into release docs'},
]

const menuActions: MenuAction[] = [
  {id: 'open', label: 'Open details', description: 'Inspect the selected item'},
  {id: 'rename', label: 'Rename item', description: 'Pretend to edit the label'},
  {id: 'delete', label: 'Delete item', description: 'Pretend to remove the row'},
]

const headerLineCount = 3
const listMarginTop = 1
const statusLineCount = 2
const statusMarginTop = 1
const modalFrameLineCount = 9

export const App: FC = () => {
  const {exit} = useApp()
  const {columns: stdoutWidth} = useWindowSize()
  const [focusedItemIndex, setFocusedItemIndex] = useState(0)
  const [focusedActionIndex, setFocusedActionIndex] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [status, setStatus] = useState('Ready. Focus a row, then press m.')

  const focusedItem = demoItems[focusedItemIndex]
  const modalWidth = Math.max(36, Math.min(72, stdoutWidth - 4))
  const modalLeft = Math.max(0, Math.floor((stdoutWidth - modalWidth) / 2))
  const modalHeight = modalFrameLineCount + menuActions.length
  const anchorTop = headerLineCount + listMarginTop + focusedItemIndex
  const modalTop = anchorTop
  const baseContentHeight =
    headerLineCount +
    listMarginTop +
    demoItems.length +
    statusMarginTop +
    statusLineCount
  const requiredOutputHeight = isMenuOpen
    ? Math.max(baseContentHeight, modalTop + modalHeight)
    : baseContentHeight
  const reservedBottomSpace = Math.max(0, requiredOutputHeight - baseContentHeight)
  const backdropRow = ' '.repeat(stdoutWidth)

  const openMenu = (): void => {
    setFocusedActionIndex(0)
    setIsMenuOpen(true)
    setStatus(`Menu opened for "${focusedItem.label}".`)
  }

  const closeMenu = (): void => {
    setIsMenuOpen(false)
    setStatus(`Menu closed for "${focusedItem.label}".`)
  }

  useInput((input, key) => {
    if (key.ctrl && input === 'c') {
      exit()
      return
    }

    if (input === 'q') {
      exit()
      return
    }

    if (isMenuOpen) {
      if (key.upArrow) {
        setFocusedActionIndex((current) =>
          current === 0 ? menuActions.length - 1 : current - 1,
        )
        return
      }

      if (key.downArrow) {
        setFocusedActionIndex((current) =>
          current === menuActions.length - 1 ? 0 : current + 1,
        )
        return
      }

      if (key.escape) {
        closeMenu()
        return
      }

      if (key.return) {
        const action = menuActions[focusedActionIndex]
        setStatus(`Action "${action.label}" executed for "${focusedItem.label}".`)
        setIsMenuOpen(false)
      }

      return
    }

    if (key.upArrow) {
      setFocusedItemIndex((current) =>
        current === 0 ? demoItems.length - 1 : current - 1,
      )
      return
    }

    if (key.downArrow) {
      setFocusedItemIndex((current) =>
        current === demoItems.length - 1 ? 0 : current + 1,
      )
      return
    }

    if (input === 'm' || key.return) {
      openMenu()
    }
  })

  return (
    <Box flexDirection="column" position="relative" width={stdoutWidth}>
      <Box flexDirection="column" paddingX={1}>
        <Text bold color="cyan">
          Ink Context Menu Demo
        </Text>
        <Text dimColor>
          Up/Down move focus. Press m or Enter to open a modal-like context menu.
        </Text>
        <Text dimColor>Esc closes the menu. q exits the demo.</Text>

        <Box flexDirection="column" marginTop={1}>
          {demoItems.map((item, index) => {
            const isFocused = index === focusedItemIndex

            return (
              <Box key={item.id}>
                <Text color={isFocused ? 'green' : undefined} dimColor={isMenuOpen}>
                  {isFocused ? '> ' : '  '}
                  {item.label}
                </Text>
                <Text dimColor>
                  {'  '}
                  {item.detail}
                </Text>
                {isFocused ? (
                  <Text color="yellow" dimColor={isMenuOpen}>
                    {'  '}
                    [m] menu
                  </Text>
                ) : null}
              </Box>
            )
          })}
        </Box>

        <Box flexDirection="column" marginTop={1}>
          <Text color="cyan" dimColor={isMenuOpen}>
            Anchor item: {focusedItem.label}
          </Text>
          <Text dimColor>Status: {status}</Text>
        </Box>

        {reservedBottomSpace > 0 ? (
          <Box flexDirection="column">
            {Array.from({length: reservedBottomSpace}).map((_, index) => (
              <Text key={index}>{backdropRow}</Text>
            ))}
          </Box>
        ) : null}
      </Box>

      {isMenuOpen ? (
        <Box
          left={modalLeft}
          position="absolute"
          top={modalTop}
        >
          <Box
            backgroundColor="black"
            borderBackgroundColor="black"
            borderStyle="single"
            flexDirection="column"
            paddingX={2}
            paddingY={1}
            width={modalWidth}
          >
            <Text bold color="yellow">
              Context menu
            </Text>
            <Text>Triggered from: {focusedItem.label}</Text>
            <Text dimColor>
              Inline anchor stays on the row; the menu itself pops near the focus.
            </Text>

            <Box flexDirection="column" marginTop={1}>
              {menuActions.map((action, index) => {
                const isSelected = index === focusedActionIndex

                return (
                  <Text key={action.id} color={isSelected ? 'green' : undefined}>
                    {isSelected ? '> ' : '  '}
                    {action.label} - {action.description}
                  </Text>
                )
              })}
            </Box>

            <Text dimColor>Up/Down choose. Enter runs action. Esc closes.</Text>
          </Box>
        </Box>
      ) : null}
    </Box>
  )
}

render(<App />)
