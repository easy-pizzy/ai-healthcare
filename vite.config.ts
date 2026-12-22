import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig({
  // GitHub Pages(https://easy-pizzy.github.io/<저장소이름>/)에 올릴 때만 하위 경로를 붙입니다.
  // 저장소 이름은 GitHub 자동 배포가 알려주는 GITHUB_REPOSITORY("계정/저장소")에서 자동으로 가져오므로
  // ai-healthcare, final-healthcare 등 어느 저장소에 올려도 주소가 맞춰집니다.
  // 로컬 개발(npm run dev)과 일반 빌드에는 영향이 없습니다.
  base:
    process.env.GITHUB_PAGES === 'true'
      ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1] || 'ai-healthcare'}/`
      : '/',
  plugins: [
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
