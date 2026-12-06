import React from 'react'
import { createRoot } from 'react-dom/client'

const { Popover, PopoverButton, PopoverPanel } = location.search === '?before'
  ? await import('before') : await import('after')

function Fixture() {
  return <main><h1>Keyboard playground</h1>
    <Popover><PopoverButton>Open</PopoverButton>
      <PopoverPanel portal id="panel"><button>Inside</button></PopoverPanel>
    </Popover><button>After</button>
  </main>
}
createRoot(document.querySelector('#root')).render(<Fixture />)
