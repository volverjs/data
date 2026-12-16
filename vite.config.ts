import path from 'node:path'
import ESLint from '@nabla/vite-plugin-eslint'
import Vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
    build: {
        lib: {
            name: '@volverjs/data',
            formats: ['es'],
            entry: {
                'index': path.resolve(import.meta.dirname, 'src/index.ts'),
                'Hash': path.resolve(import.meta.dirname, 'src/Hash.ts'),
                'HttpClient': path.resolve(import.meta.dirname, 'src/HttpClient.ts'),
                'RepositoryHttp': path.resolve(
                    import.meta.dirname,
                    'src/RepositoryHttp.ts',
                ),
                'UrlBuilder': path.resolve(import.meta.dirname, 'src/UrlBuilder.ts'),
                'vue/index': path.resolve(import.meta.dirname, 'src/vue/index.ts'),
            },
            fileName: (_format, entryName) => `${entryName}.js`,
        },
        rollupOptions: {
            external: ['vue', 'ky', 'node-fetch', 'qs'],
            output: {
                exports: 'named',
                globals: {
                    'vue': 'Vue',
                    'ky': 'ky',
                    'qs': 'qs',
                    'node-fetch': 'fetch',
                },
            },
        },
    },
    plugins: [
        // https://github.com/vitejs/vite-plugin-vue
        Vue({
            include: [/\.vue$/],
        }),

        // https://github.com/nabla/vite-plugin-eslint
        ESLint(),
    ],
})
