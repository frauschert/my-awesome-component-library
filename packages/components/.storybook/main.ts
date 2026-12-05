import type { StorybookConfig } from '@storybook/react-vite'
import { mergeConfig } from 'vite'
import svgr from 'vite-plugin-svgr'

const config: StorybookConfig = {
    // Required
    framework: '@storybook/react-vite',

    stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
    addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],

    async viteFinal(config) {
        return mergeConfig(config, {
            plugins: [svgr()],
        })
    },
}

export default config
