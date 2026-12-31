export function installViewport() {
  const viewport = window.visualViewport
  const root = document.documentElement
  const editable = 'input,textarea,[contenteditable="true"]'
  let frame
  function update() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const height = viewport?.height || window.innerHeight
      root.style.setProperty('--visible-height', height + 'px')
      root.style.setProperty('--viewport-top', (viewport?.offsetTop || 0) + 'px')
      root.classList.toggle(
        'keyboard',
        window.innerHeight - height > 100 && document.activeElement.matches(editable)
      )
      if (document.activeElement.matches(editable)) {
        document.activeElement.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    })
  }
  update()
  window.addEventListener('resize', update)
  viewport?.addEventListener('resize', update)
  viewport?.addEventListener('scroll', update)
  document.addEventListener('focusin', update)
  document.addEventListener('focusout', update)
  // 弹窗会自动聚焦第一个按钮。只在用键盘导航时显示焦点框，轻触不改变选中样式。
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) root.classList.add('keyboard-navigation')
  }, true)
  document.addEventListener('pointerdown', () => root.classList.remove('keyboard-navigation'), true)
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest(editable + ',label,button,a') && document.activeElement.matches(editable)) {
      document.activeElement.blur()
    }
  })
  for (const type of ['dragstart', 'contextmenu']) {
    document.addEventListener(type, (event) => {
      if (!event.target.closest(editable)) event.preventDefault()
    })
  }
}
