
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import { installBundledFonts } from './fonts/bundledFonts'

// 内置字体只声明 @font-face（懒加载），被模板/用户真正引用时才下载对应 woff2
installBundledFonts()

createApp(App).mount('#app')