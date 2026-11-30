
import { defineConfig } from 'eslint/config'
import mainConfig from '@dataport/eslint-config-geodev'
import browserConfig from '@dataport/eslint-config-geodev/browser'
import vueConfig from '@dataport/eslint-config-geodev/vue'
import tsConfig from '@dataport/eslint-config-geodev/typescript'
import tsVueConfig from '@dataport/eslint-config-geodev/typescript-vue'

export default defineConfig([
	{
		files: ['src/**/*.{js,ts,vue}'],
		extends: [mainConfig, browserConfig],
	},
	{
		files: ['src/**/*.ts'],
		extends: [tsConfig],
	},
	{
		files: ['src/**/*.vue'],
		extends: [vueConfig, tsVueConfig],
	},
])
