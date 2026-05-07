import type { Preview } from '@storybook/nextjs-vite'
import React from 'react'
import { ChakraProvider, defaultSystem } from '@chakra-ui/react'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      test: 'todo'
    }
  },

  decorators: [
    (Story) => (
      React.createElement(ChakraProvider, { value: defaultSystem },
        React.createElement(Story)
      )
    ),
  ],
};

export default preview;