import React from 'react'
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react'
import {Button} from "@heroui/react";

const App = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold">My App</h1>
      <Button>Click me</Button>
      
      <header>
        <Show when="signed-out">
          <SignInButton mode="modal"/>
          <SignUpButton mode="modal"/>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>


    </div>
  )
}

export default App
