<template>
  <div class="app-shell flex h-screen w-screen bg-gray-950 text-gray-100"
       :class="{ 'panel-left-open': leftOpen, 'panel-right-open': rightOpen, 'is-focus': focusMode }">
    <!-- 左侧：模板库（LibraryPanel，状态经 libraryCtx 注入） -->
    <LibraryPanel :ctx="libraryCtx" />

    <!-- 中间：画布 -->
    <main class="canvas-main flex-1 min-w-0 flex flex-col bg-gray-950 relative overflow-hidden">
      <!-- Canvas Toolbar（保留原有能力） -->
      <div v-show="!focusMode" class="canvas-toolbar h-10 bg-gray-900 border-b border-gray-800 flex items-center px-4 gap-2 text-xs z-10">
        <span class="text-gray-400 w-10 text-center tabular-nums">{{ Math.round(canvasScale * 100) }}%</span>
        <button @click="zoom(-0.1)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="缩小"><Icon name="minus" :size="14" /></button>
        <button @click="zoom(0.1)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="放大"><Icon name="plus" :size="14" /></button>
        <button @click="fitScreen" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="适应窗口并居中">适应</button>
        <div class="w-px h-4 bg-gray-700 mx-2"></div>
        <select v-model="pendingRatio" @change="handleRatioChange" class="input bg-gray-800 border border-gray-700 rounded px-2 py-1 text-gray-300 text-xs">
          <option v-for="o in RATIO_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
        <div v-if="pendingRatio === 'custom'" class="flex items-center gap-1">
          <input type="number" v-model.number="customW" class="input w-16 bg-gray-800 border border-gray-700 rounded px-1 py-1 text-xs text-center" placeholder="宽" />
          <span class="text-gray-500">×</span>
          <input type="number" v-model.number="customH" class="input w-16 bg-gray-800 border border-gray-700 rounded px-1 py-1 text-xs text-center" placeholder="高" />
          <button @click="applyCustomSize" class="btn btn-primary btn-sm">应用</button>
        </div>
        <select value="" @change="applyPlatformPreset" class="input bg-gray-800 border border-gray-700 rounded px-1.5 py-1 text-gray-300 text-xs" title="平台标准像素一键套用">
          <option value="" disabled>平台尺寸</option>
          <option v-for="p in PLATFORM_SIZES" :key="p.name" :value="`${p.w}x${p.h}`">{{ platformSizeLabel(p) }}</option>
        </select>
        <div class="flex-1"></div>
        <button @click="undo" :disabled="historyIndex <= 0" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-45" title="撤销 (Ctrl+Z)"><Icon name="undo" :size="14" /></button>
        <button @click="redo" :disabled="historyIndex >= history.length - 1" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-45" title="重做 (Ctrl+Y)"><Icon name="redo" :size="14" /></button>
        <div class="w-px h-4 bg-gray-700 mx-2"></div>
        <button @click="toggleAnimations" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="暂停 / 播放动效">
          <Icon :name="animationsStopped ? 'play' : 'pause'" :size="14" /> {{ animationsStopped ? '播放' : '暂停' }}
        </button>
        <div class="w-px h-4 bg-gray-700 mx-2"></div>
        <button @click="setFocusMode(true)" class="px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded" title="全屏专注编辑（. 键切换）"><Icon name="maximize" :size="14" /> 全屏</button>
      </div>

      <!-- 导入草稿横幅：草稿只活在当前会话，给一条明显的回程/导出提示 -->
      <div v-if="draftTemplate" class="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/30 flex items-center gap-3 text-xs shrink-0">
        <span class="text-amber-300"><Icon name="download" :size="14" /> 草稿模板「{{ draftTemplate.name }}」· 尚未保存，可在 <Icon name="settings" :size="14" /> 高级功能里导出备份</span>
        <span class="flex-1"></span>
        <button @click="exitDraft" class="px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 shrink-0"><Icon name="x" :size="14" /> 退出草稿</button>
      </div>

      <!-- 自动暂存恢复横幅：草稿箱按模板各存一份，多份时下拉选一个恢复 -->
      <div v-if="autosavePrompt.length" class="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/30 flex items-center gap-3 text-xs shrink-0">
        <span class="text-amber-300 shrink-0"><Icon name="history" :size="14" /> 未导出的编辑{{ autosavePrompt.length > 1 ? `（草稿箱 ${autosavePrompt.length} 份）` : '' }}：</span>
        <select v-if="autosavePrompt.length > 1" v-model.number="autosavePick" class="input bg-gray-800 border border-gray-700 rounded px-1.5 py-0.5 text-amber-200 max-w-[240px] shrink-0">
          <option v-for="(d, i) in autosavePrompt" :key="d.tpl.id" :value="i">「{{ d.tpl.name }}」· {{ fmtAgo(d.at) }}</option>
        </select>
        <span v-else class="text-amber-200 truncate">「{{ autosavePrompt[0].tpl.name }}」· {{ fmtAgo(autosavePrompt[0].at) }}</span>
        <span class="flex-1"></span>
        <button @click="restoreAutosave" class="btn btn-primary btn-sm shrink-0">恢复编辑</button>
        <button @click="dismissAutosave" class="px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-300 shrink-0" title="只丢这一份草稿，其余照常保留">忽略</button>
      </div>

      <!-- 元素操作条（悬浮层，出现/消失不推动画布：复制/删除/锁定/图层/对齐） -->
      <div v-if="selectedIds.length > 0" :class="['absolute left-0 right-0 bg-gray-900/90 backdrop-blur border-b border-gray-800 flex items-center px-4 py-1.5 gap-1 text-xs z-20 flex-wrap', focusMode ? (draftTemplate && autosavePrompt.length ? 'top-[58px]' : (draftTemplate || autosavePrompt.length) ? 'top-[29px]' : 'top-0') : (draftTemplate && autosavePrompt.length ? 'top-[98px]' : (draftTemplate || autosavePrompt.length) ? 'top-[69px]' : 'top-10')]">
        <span class="text-gray-500 mr-1">{{ selectedIds.length > 1 ? `已选 ${selectedIds.length} 项` : '已选 1 项' }}</span>
        <button @click="duplicateSelected()" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="复制一份 (Ctrl+D)"><Icon name="copy-plus" :size="14" /> 复制</button>
        <button @click="copySelected()" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="拷贝 (Ctrl+C)"><Icon name="copy" :size="14" /></button>
        <button @click="pasteClipboard()" :disabled="!clipboard.length" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-45" title="粘贴 (Ctrl+V)"><Icon name="clipboard-paste" :size="14" /></button>
        <button @click="deleteSelected()" class="px-2 py-1 bg-gray-800 rounded hover:bg-red-700/60" title="删除 (Delete)"><Icon name="trash" :size="14" /></button>
        <button @click="toggleLockSelected()" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="锁定 / 解锁"><Icon :name="anySelectedLocked ? 'lock-open' : 'lock'" :size="14" /> {{ anySelectedLocked ? '解锁' : '锁定' }}</button>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <button @click="reorderSelected('front')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="移到最前"><Icon name="arrow-up-to-line" :size="14" /></button>
        <button @click="reorderSelected('forward')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="上移一层"><Icon name="arrow-up" :size="14" /></button>
        <button @click="reorderSelected('backward')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="下移一层"><Icon name="arrow-down" :size="14" /></button>
        <button @click="reorderSelected('back')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="移到最后"><Icon name="arrow-down-to-line" :size="14" /></button>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <span class="text-gray-500">微调:</span>
        <select v-model.number="nudgeStep" class="input bg-gray-800 border border-gray-700 rounded px-1 py-0.5 text-xs text-gray-200 focus:border-amber-500"
                title="每次点按移动多少设计像素（方向键默认 2px，Shift+方向键 10px）">
          <option :value="1">1px</option>
          <option :value="2">2px</option>
          <option :value="5">5px</option>
          <option :value="10">10px</option>
        </select>
        <button @click="nudgeSelected(-nudgeStep, 0)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" :title="`左移 ${nudgeStep}px`"><Icon name="arrow-left" :size="14" /></button>
        <button @click="nudgeSelected(nudgeStep, 0)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" :title="`右移 ${nudgeStep}px`"><Icon name="arrow-right" :size="14" /></button>
        <button @click="nudgeSelected(0, -nudgeStep)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" :title="`上移 ${nudgeStep}px`"><Icon name="arrow-up" :size="14" /></button>
        <button @click="nudgeSelected(0, nudgeStep)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" :title="`下移 ${nudgeStep}px`"><Icon name="arrow-down" :size="14" /></button>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <span class="text-gray-500">对齐画布:</span>
        <button @click="alignSelected('left')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="左对齐"><Icon name="align-start-vertical" :size="14" /></button>
        <button @click="alignSelected('hcenter')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="水平居中"><Icon name="align-center-vertical" :size="14" /></button>
        <button @click="alignSelected('right')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="右对齐"><Icon name="align-end-vertical" :size="14" /></button>
        <button @click="alignSelected('top')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="顶对齐"><Icon name="align-start-horizontal" :size="14" /></button>
        <button @click="alignSelected('vcenter')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="垂直居中"><Icon name="align-center-horizontal" :size="14" /></button>
        <button @click="alignSelected('bottom')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="底对齐"><Icon name="align-end-horizontal" :size="14" /></button>
        <template v-if="selectedIds.length > 1">
          <div class="w-px h-4 bg-gray-700 mx-1"></div>
          <span class="text-gray-500">对齐所选:</span>
          <button @click="alignToSelection('left')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="全部贴齐最左"><Icon name="arrow-left-to-line" :size="14" /></button>
          <button @click="alignToSelection('hcenter')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="全部水平居中对齐"><Icon name="move-horizontal" :size="14" /></button>
          <button @click="alignToSelection('right')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="全部贴齐最右"><Icon name="arrow-right-to-line" :size="14" /></button>
          <button @click="alignToSelection('top')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="全部贴齐最上"><Icon name="arrow-up-to-line" :size="14" /></button>
          <button @click="alignToSelection('vcenter')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="全部垂直居中对齐"><Icon name="move-vertical" :size="14" /></button>
          <button @click="alignToSelection('bottom')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="全部贴齐最下"><Icon name="arrow-down-to-line" :size="14" /></button>
        </template>
        <template v-if="selectedIds.length > 2">
          <div class="w-px h-4 bg-gray-700 mx-1"></div>
          <button @click="distributeSelected('h')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="水平等间距分布（两端不动，按视觉中心）"><Icon name="distribute-horizontal" :size="14" /> 水平分布</button>
          <button @click="distributeSelected('v')" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="垂直等间距分布（两端不动，按视觉中心）"><Icon name="distribute-vertical" :size="14" /> 垂直分布</button>
        </template>
      </div>

      <!-- 画布容器 -->
      <div ref="viewportContainerRef" class="canvas-stage-wrap flex-1 p-8 flex items-center justify-center overflow-hidden" :style="{ cursor: isPanning ? 'grabbing' : spaceHeld ? 'grab' : 'default' }" @wheel.prevent="handleWheel" @mousedown="handleMouseDown"
           @dragenter="onCanvasDragEnter" @dragover="onCanvasDragOver" @dragleave="onCanvasDragLeave" @drop="onCanvasDrop">
        <div class="stage-frame w-full h-full relative overflow-hidden" style="max-width: 100%; max-height: 100%;">
          <template v-if="displayTemplate">
            <TemplateRenderer
              ref="rendererRef"
              :template="displayTemplate"
              :scale="canvasScale"
              :offset-x="canvasOffset.x"
              :offset-y="canvasOffset.y"
              :selected-ids="selectedIds"
              :freeze="animationsStopped"
              :is-panning="isPanning"
              :pan-mode="spaceHeld"
              :view-width="designSize.w"
              :view-height="designSize.h"
              :ratio-algorithm="ratioAlgorithm"
              :content-anchor="ratioAnchor"
              :center-line="prefs.guides"
              :rulers="prefs.rulers"
              :guides="currentGuides"
              :grid="prefs.grid"
              :grid-step="prefs.gridStep"
              :grid-style="prefs.gridStyle"
              @update-guides="onGuidesUpdate"
              @broken-images="onBrokenImages"
              @select-element="handleSelectElement"
              @update-elements="handleElementsMove"
              @update-element-transform="handleTransformUpdate"
            />
            <div v-if="brokenImages.length" class="absolute top-2 right-2 z-50">
              <button @click="brokenListOpen = !brokenListOpen"
                      class="bg-red-600/90 hover:bg-red-500 text-white text-xs px-2.5 py-1.5 rounded-md shadow-lg flex items-center gap-1">
                <Icon name="alert-triangle" :size="14" /> {{ brokenImages.length }} 张图加载失败
              </button>
              <div v-if="brokenListOpen" class="absolute right-0 top-full mt-1 w-64 max-h-56 overflow-auto bg-gray-900/95 border border-red-900 rounded-md shadow-xl p-2 space-y-1">
                <p class="text-[11px] text-gray-500 leading-relaxed">「{{ draftTemplate?.name || currentTemplate?.name || '-' }}」内加载失败的图片元素，点击可选中并在属性面板换图：</p>
                <button v-for="id in brokenImages" :key="id" @click="jumpToBrokenImage(id)"
                        class="w-full text-left text-xs font-mono text-red-300 hover:bg-red-900/40 rounded px-2 py-1 truncate"><Icon name="image" :size="14" /> {{ id }}</button>
              </div>
            </div>
          </template>
          <!-- 拖放落点高亮：命中图片/坑位框住目标，空白/拒绝框住整张画布，文案明示松手语义 -->
          <div v-if="dragActive" class="absolute z-40 pointer-events-none rounded-md border-2 border-dashed transition-[left,top,width,height] duration-75"
               :class="dropKind === 'reject' ? 'border-red-400/90 bg-red-500/10' : 'border-amber-400 bg-amber-400/10'"
               :style="dropOverlayStyle">
            <span class="absolute top-2 left-2 flex items-center gap-1 rounded px-2 py-1 text-xs font-medium shadow-lg"
                  :class="dropKind === 'reject' ? 'bg-red-500 text-white' : 'bg-amber-400 text-amber-950'">
              <Icon name="image" :size="14" /> {{ dropLabel }}
            </span>
          </div>
          <div v-else-if="!displayTemplate" class="flex flex-col items-center justify-center h-full gap-5 select-none">
            <div class="stage-ghost flex items-center justify-center rounded-lg border-2 border-dashed border-gray-600/50"
                 :style="{ width: '180px', maxHeight: '46vh', aspectRatio: designSize.w + ' / ' + designSize.h }">
              <span class="text-base font-medium tracking-[0.2em] text-gray-500">{{ canvasRatio === 'custom' ? designSize.w + '×' + designSize.h : canvasRatio }}</span>
            </div>
            <p class="text-sm text-gray-400">从左侧选一个模板，开始这一张</p>
            <p class="text-[11px] text-gray-500 -mt-3">选好后在右侧改文案与配色，最后导出高清封面</p>
          </div>
        </div>
      </div>

      <!-- 画布底部状态条：当前模板 / 设计尺寸 / 缩放（全屏专注模式换成底部浮条） -->
      <div v-if="displayTemplate && !focusMode" class="px-4 py-1.5 border-t border-gray-800 bg-gray-900/50 flex items-center gap-4 text-[11px] whitespace-nowrap overflow-x-auto nice-scroll">
        <span class="text-gray-400 shrink-0" :title="currentCatName ? '分类：' + currentCatName : '未分类'">当前：{{ draftTemplate?.name || currentTemplate?.name || '-' }}</span>
        <span class="text-gray-500 shrink-0 tabular-nums">设计尺寸 {{ designSize.w }} × {{ designSize.h }}（{{ canvasRatio }}）· 缩放 {{ Math.round(canvasScale * 100) }}% 仅影响预览</span>
        <button @click="resetToOriginal" :disabled="!editCount" class="ml-auto shrink-0 border rounded px-2 py-0.5 transition-colors duration-150" :class="editCount ? 'text-gray-400 hover:text-white border-gray-700 hover:border-red-500' : 'text-gray-700 border-gray-800 cursor-not-allowed'" :title="editCount ? `丢弃全部 ${editCount} 处改动，回到模板原始状态（重置后 Ctrl+Z 可撤销）` : '当前没有任何改动，无需重置'"><Icon name="rotate-ccw" :size="14" /> 重置{{ editCount ? `（${editCount} 处改动）` : '' }}</button>
        <button @click="hotkeysOpen = true" class="shrink-0 text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded px-2 py-0.5 transition-colors duration-150" title="查看全部鼠标与键盘操作（? 键）"><Icon name="keyboard" :size="14" /> 快捷键</button>
      </div>

      <!-- 全屏专注模式底部浮条：缩放/比例/撤销/动效/另存/导出常驻，退出入口显眼 -->
      <div v-if="focusMode" class="absolute left-1/2 -translate-x-1/2 bottom-3 z-40 flex items-center gap-1.5 bg-gray-900/90 backdrop-blur border border-gray-700 rounded-full px-3 py-1.5 text-xs shadow-2xl whitespace-nowrap">
        <span class="text-gray-500 max-w-[240px] truncate tabular-nums">{{ draftTemplate?.name || currentTemplate?.name || '-' }} · {{ designSize.w }}×{{ designSize.h }}（{{ canvasRatio }}）</span>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <button @click="zoom(-0.1)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="缩小"><Icon name="minus" :size="14" /></button>
        <span class="text-gray-400 w-10 text-center tabular-nums">{{ Math.round(canvasScale * 100) }}%</span>
        <button @click="zoom(0.1)" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="放大"><Icon name="plus" :size="14" /></button>
        <button @click="fitScreen" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="适应窗口并居中">适应</button>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <select v-model="pendingRatio" @change="handleRatioChange" class="input bg-gray-800 border border-gray-700 rounded px-1.5 py-1 text-gray-300 text-xs" title="切换画布比例">
          <option v-for="o in RATIO_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
        <template v-if="pendingRatio === 'custom'">
          <input type="number" v-model.number="customW" class="input w-14 bg-gray-800 border border-gray-700 rounded px-1 py-1 text-xs text-center" placeholder="宽" />
          <span class="text-gray-500">×</span>
          <input type="number" v-model.number="customH" class="input w-14 bg-gray-800 border border-gray-700 rounded px-1 py-1 text-xs text-center" placeholder="高" />
          <button @click="applyCustomSize" class="btn btn-primary btn-sm">应用</button>
        </template>
        <select value="" @change="applyPlatformPreset" class="input bg-gray-800 border border-gray-700 rounded px-1.5 py-1 text-gray-300 text-xs" title="平台标准像素一键套用">
          <option value="" disabled>平台尺寸</option>
          <option v-for="p in PLATFORM_SIZES" :key="p.name" :value="`${p.w}x${p.h}`">{{ platformSizeLabel(p) }}</option>
        </select>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <button @click="undo" :disabled="historyIndex <= 0" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-45" title="撤销 (Ctrl+Z)"><Icon name="undo" :size="14" /></button>
        <button @click="redo" :disabled="historyIndex >= history.length - 1" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700 disabled:opacity-45" title="重做 (Ctrl+Y)"><Icon name="redo" :size="14" /></button>
        <button @click="toggleAnimations" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="暂停 / 播放动效"><Icon :name="animationsStopped ? 'play' : 'pause'" :size="14" /></button>
        <button @click="toggleFocusPanel" class="px-2 py-1 rounded" :class="focusPanel ? 'bg-amber-500 text-gray-950 font-semibold hover:bg-amber-400' : 'bg-gray-800 hover:bg-gray-700'" title="唤出 / 收起属性面板"><Icon name="sliders" :size="14" /> 属性</button>
        <div class="w-px h-4 bg-gray-700 mx-1"></div>
        <button @click="saveAsMyTemplate" class="px-2 py-1 bg-gray-800 rounded hover:bg-gray-700" title="存入「我的模板」"><Icon name="save" :size="14" /></button>
        <button @click="showBatchModal = true" :disabled="!displayTemplate" class="px-2 py-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-45 rounded-full text-gray-200" title="批量出图：贴表格一行一条，一次导出 N 张"><Icon name="layers" :size="14" /> 批量</button>
        <button @click="showExportModal = true" :disabled="!displayTemplate" class="btn btn-primary btn-sm rounded-full" title="导出图片"><Icon name="upload" :size="14" /> 导出</button>
        <button @click="setFocusMode(false)" class="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 rounded-full text-gray-200" title="退出全屏专注编辑（. 或 Esc）"><Icon name="x" :size="14" /> 退出</button>
      </div>

      <!-- 我的模板操作反馈 toast：贴在画布底部居中堆叠（最多 3 条），自动消失、可点关闭图标立刻关掉 -->
      <div v-if="mineToasts.length" class="absolute left-1/2 bottom-14 -translate-x-1/2 z-[60] flex flex-col-reverse items-center gap-1.5 max-w-[92%]" aria-live="polite">
        <div v-for="t in mineToasts" :key="t.id" class="toast flex items-center gap-2 bg-gray-800/95 border border-gray-700 rounded-lg pl-3 pr-4 py-2 text-xs text-gray-100 shadow-xl"
          :class="t.icon === 'alert-triangle' || t.icon === 'x-circle' ? 'toast-error' : t.icon === 'check-circle' || t.icon === 'save' || (t.icon === 'star' && t.filled) ? 'toast-success' : ''">
          <img v-if="t.thumb" :src="t.thumb" alt="" class="w-10 h-10 rounded object-cover border border-gray-700 shrink-0" />
          <Icon v-if="t.icon" :name="t.icon" :size="14" :filled="t.filled" />
          <span class="whitespace-pre-wrap">{{ t.msg }}</span>
          <button @click="dismissMineToast(t.id)" title="关闭" class="shrink-0 text-gray-500 hover:text-white leading-none cursor-pointer"><Icon name="x" :size="14" /></button>
        </div>
      </div>

      <FloatingToolbar
        v-if="displayTemplate && selectedId"
        :selected-id="selectedId"
        :template="displayTemplate"
        :overrides="overrides"
        :canvas-scale="canvasScale"
        :nudge-step="nudgeStep"
        @update:overrides="handleOverrideUpdate"
      />
    </main>

    <!-- 窄屏抽屉层（<1100px 才显示，见 style.css）：backdrop 点关 + 边缘唤出签 -->
    <div class="panel-backdrop" @click="closePanels"></div>
    <button class="panel-tab panel-tab-left" @click="toggleLeft" :aria-expanded="leftOpen" title="打开模板库">模板库</button>
    <button class="panel-tab panel-tab-right" @click="toggleRight" :aria-expanded="rightOpen" title="打开属性面板">属性</button>

    <!-- 右侧：属性面板（PropertiesPanel，状态经 propertiesCtx 注入） -->
    <PropertiesPanel :ctx="propertiesCtx" />

    <!-- Modals -->
    <DeveloperModal v-if="showDevModal" :show="showDevModal" :current-template="activeTemplate" :overrides="overrides" :history="history" :history-index="historyIndex" :hidden-ids="prefs.hiddenTemplates" :unsaved-note="unsavedNote" :user-templates="userTemplates" @close="showDevModal = false" @import="handleImport" @import-batch="handleImportBatch" @jump="jumpToHistory" @toggle-hidden="toggleTemplateHidden" @unhide-all="unhideAllTemplates" @hide-all="hideAllTemplates" @bake-download="handleBakeDownload" @bake-copy="handleBakeCopy" @save-user="showDevModal = false; saveAsMyTemplate()" @rename-user="renameUserTemplate" @delete-user="removeUserTemplate" />
    <SvgEditorModal v-if="svgEditor" :el-id="svgEditor.id" :src="svgEditor.src" @close="svgEditor = null" @apply="onSvgApply" />

    <!-- 通用确认/命名对话框：替代 window.confirm/prompt；点遮罩不关闭，Esc 取消，Enter 确定 -->
    <div v-if="dialog" class="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center">
      <div ref="dialogCard" tabindex="-1" @keydown="onDialogKey"
        class="w-[380px] max-w-[92vw] bg-gray-900 border border-gray-700 rounded-lg shadow-2xl p-4 outline-none">
        <div class="flex items-start gap-2">
          <div class="text-sm font-semibold text-white flex-1">{{ dialog.title }}</div>
          <button @click="closeDialog(false)" class="text-gray-500 hover:text-gray-300 shrink-0" title="关闭 (Esc)"><Icon name="x" :size="14" /></button>
        </div>
        <p v-if="dialog.detail" class="mt-2 text-xs text-gray-400 leading-5 whitespace-pre-line">{{ dialog.detail }}</p>
        <input v-if="dialog.kind === 'prompt'" v-model="dialog.value" autofocus
          class="input mt-3 w-full bg-gray-800 border border-gray-600 rounded px-2 py-1.5 text-sm text-white focus:border-amber-500" />
        <div class="mt-4 flex justify-end gap-2 text-xs">
          <button @click="closeDialog(false)" class="btn btn-secondary btn-sm">取消</button>
          <button @click="closeDialog(true)" :class="['btn btn-sm', dialog.danger ? 'btn-danger' : 'btn-primary']">{{ dialog.okText }}</button>
        </div>
      </div>
    </div>

    <!-- 素材库用途说明弹窗 -->
    <div v-if="assetHelp" class="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm" @click.self="assetHelp = false">
      <div class="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-[440px] max-w-[90vw] p-5">
        <div class="flex justify-between items-center mb-3">
          <h4 class="text-base font-semibold text-white"><Icon name="image" :size="18" /> 素材库是干什么的？</h4>
          <button @click="assetHelp = false" class="btn btn-ghost btn-icon leading-none"><Icon name="x" :size="18" /></button>
        </div>
        <div class="text-sm text-gray-300 space-y-2.5 leading-relaxed">
          <p>本地素材夹：上传的图片会存进项目素材文件夹，换机、重装都不丢。</p>
          <p>点缩略图即把当前选中的图片换成这张。</p>
          <p>展开素材库后，先用「存入」下拉选好分类，再点上传；外链图也可点「存入」收进素材库，不怕原链接失效。</p>
          <p class="text-xs text-gray-500">打包版打开时素材库不可用，上传的图片只在本会话有效。</p>
        </div>
        <div class="mt-4 text-right">
          <button @click="assetHelp = false" class="btn btn-secondary">知道了</button>
        </div>
      </div>
    </div>
    <!-- SVG 改大小说明弹窗 -->
    <div v-if="svgSizeHelp" class="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm" @click.self="svgSizeHelp = false">
      <div class="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-[380px] max-w-[90vw] p-5">
        <div class="flex justify-between items-center mb-3">
          <h4 class="text-base font-semibold text-white"><Icon name="ruler" :size="18" /> SVG 怎么改大小？</h4>
          <button @click="svgSizeHelp = false" class="btn btn-ghost btn-icon leading-none"><Icon name="x" :size="18" /></button>
        </div>
        <p class="text-sm text-gray-300 leading-relaxed">去上方「Transform」：画布 8 向拖柄随便拽，Width / Height 填数精确到像素——矢量图放大不失真，放心拉。</p>
        <div class="mt-4 text-right">
          <button @click="svgSizeHelp = false" class="btn btn-secondary">知道了</button>
        </div>
      </div>
    </div>
    <!-- 怎么选中元素：四条路径一次说清 -->
    <div v-if="selectHelp" class="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm" @click.self="selectHelp = false">
      <div class="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-[460px] max-w-[90vw] p-5">
        <div class="flex justify-between items-center mb-3">
          <h4 class="text-base font-semibold text-white"><Icon name="target" :size="18" /> 怎么选中想改的元素？</h4>
          <button @click="selectHelp = false" class="btn btn-ghost btn-icon leading-none"><Icon name="x" :size="18" /></button>
        </div>
        <div class="text-sm text-gray-300 space-y-2.5 leading-relaxed">
          <p><span class="num-badge">1</span> <b class="text-white">直接点击</b>——看到什么点什么。选中后拖画布上的 8 向手柄改大小，或到「<Icon name="ruler" :size="14" /> Transform」填 X / Y / Width / Height 数值。</p>
          <p><span class="num-badge">2</span> <b class="text-white">Alt+点击</b>——同一处叠了好几层、或被透明装饰挡住？按住 Alt 连点，从最上层往下逐层循环拾取。</p>
          <p><span class="num-badge">3</span> <b class="text-white">选元素下拉</b>——本行上方那个下拉，按层级从上到下列出全部元素；点不中的低透明装饰、渐变层从这里直接点名。</p>
          <p><span class="num-badge">4</span> <b class="text-white">Tab / Shift+Tab</b>——按层级正序/倒序逐个遍历选中，配方向键微调，全程不用鼠标。</p>
          <p class="text-xs text-gray-500">一句话记住：点不中就 Alt，还不行就下拉。</p>
        </div>
        <div class="mt-4 text-right">
          <button @click="selectHelp = false" class="btn btn-secondary">知道了</button>
        </div>
      </div>
    </div>
    <!-- 快捷键总览（? 键或状态条按钮打开，清单见 ShortcutHelp） -->
    <ShortcutHelp :show="hotkeysOpen" @close="hotkeysOpen = false" />
    <ExportModal v-if="showExportModal" :show="showExportModal" :export-width="designSize.w" :export-height="designSize.h" :busy="exportBusy" @close="showExportModal = false" @export="handleExport" @copy-image="handleCopyImage" />
    <BatchExportModal v-if="showBatchModal" :show="showBatchModal" :busy="batchBusy" :progress="batchProgress"
      :slot-count="copySlots.filter(r => !r.imageSlot).length" :export-width="designSize.w" :export-height="designSize.h"
      @close="showBatchModal = false" @run="runBatch" />
    <RatioChangeDialog v-if="showRatioDialog" :show="showRatioDialog" :from-label="ratioLabel(canvasRatio)" :to-label="ratioLabel(pendingRatio)"
                       :allow-side-anchor="sizeForRatio(pendingRatio, nativeSize.w).w !== nativeSize.w"
                       :remembered="!!prefs.ratioAlgo"
                       @close="showRatioDialog = false; pendingRatio = canvasRatio" @confirm="applyRatioChange" />
    <!-- 离屏渲染炉：位置在视口外，只负责被调来截图，用户看不到 -->
    <ThumbForge ref="forgeRef" />
  </div>
</template>

<script setup lang="ts">
// App.vue：编辑器编排层。核心状态（模板/选中/overrides/设计尺寸）在此持有，
// 各域逻辑拆到 composables/*、左右侧栏拆到 components/panels/*（ctx 注入，见 panelCtx.ts）。
// 本文件只负责：状态声明、按依赖与 watcher 注册顺序实例化各域、模板选择/导入/草稿恢复
// 等跨域编排、首屏加载与卸载清理。拆分均为纯搬移，行为不变。
import { ref, reactive, computed, onMounted, nextTick, watch, onUnmounted, defineAsyncComponent } from 'vue'
import Icon from './components/Icon.vue'
import TemplateRenderer from './components/TemplateRenderer.vue'
import FloatingToolbar from './components/FloatingToolbar.vue'
// 低频弹窗异步加载（性能 Round2 #13）：四者均为 v-if 门控，首屏不进主包，
// 首次打开时才拉对应 chunk；props/emits 与同步版一致，行为不变。
const DeveloperModal = defineAsyncComponent(() => import('./components/DeveloperModal.vue'))
const SvgEditorModal = defineAsyncComponent(() => import('./components/SvgEditorModal.vue'))
const ExportModal = defineAsyncComponent(() => import('./components/ExportModal.vue'))
const BatchExportModal = defineAsyncComponent(() => import('./components/BatchExportModal.vue'))
import RatioChangeDialog from './components/RatioChangeDialog.vue'
import ThumbForge from './components/ThumbForge.vue'
import ShortcutHelp from './components/ShortcutHelp.vue'
import LibraryPanel, { type LibraryPanelCtx } from './components/panels/LibraryPanel.vue'
import PropertiesPanel, { type PropertiesPanelCtx } from './components/panels/PropertiesPanel.vue'
import { bindPanelCtx } from './components/panels/panelCtx'
import { useThumbnails } from './composables/useThumbnails'
import { useResponsivePanels } from './composables/useResponsivePanels'
import { getCategories, loadTemplatesByCategory, CATEGORY_REGISTRY, getCategoryGroups } from './core'
import { resolveTemplate } from './core/engine/resolver'
import { buildFontGroups } from './utils/fontRegistry'
import { loadPrefs, setPrefsFailHook } from './utils/prefs'
import { loadAutosaves, clearAutosave, takeUserTemplatesLoadError, peekCorruptBackup, containsBlobUrl } from './utils/userTemplates'
import { clampDesignSize } from './utils/exportBounds'
import { useClonePrompt } from './composables/useClonePrompt'
import { useExport } from './composables/useExport'
import { useUserTemplates } from './composables/useUserTemplates'
import { useHistory } from './composables/useHistory'
import { useAutosave } from './composables/useAutosave'
import { useDialog } from './composables/useDialog'
import { buildGroups } from './utils/grouping'
import type { IconName } from './utils/iconPaths'
import { useEditorToasts } from './composables/useEditorToasts'
import { useCanvasViewport } from './composables/useCanvasViewport'
import { useLibraryChrome } from './composables/useLibraryChrome'
import { useElementOps } from './composables/useElementOps'
import { usePropTabs } from './composables/usePropTabs'
import { useTemplateLibrary } from './composables/useTemplateLibrary'
import { useCopySlots } from './composables/useCopySlots'
import { useCanvasRatio } from './composables/useCanvasRatio'
import { useGroupStyle } from './composables/useGroupStyle'
import { useImageAssets } from './composables/useImageAssets'
import { useCanvasDropPaste } from './composables/useCanvasDropPaste'
import { usePalette } from './composables/usePalette'
import { useEditorKeyboard } from './composables/useEditorKeyboard'
import type { Template, ResolvedTemplate, TemplateCategory, UserOverrides } from '@/types/types'

const prefs = reactive(loadPrefs())

const categories = getCategories()
const categoryGroups = getCategoryGroups()
const templateCache = ref<Record<string, Template[]>>({})
const currentTemplate = ref<Template | null>(null)
const draftTemplate = ref<Template | null>(null)
const { mineToasts, toastMine, dismissMineToast, fmtAgo } = useEditorToasts()
// prefs 写盘失败时统一出声（7 个调用点不用各自记得检查返回值）
setPrefsFailHook(toastMine)
const DEFAULT_SEED = 'cover-maker-2026'
const seed = ref<string | number>(DEFAULT_SEED)
const rendererRef = ref<InstanceType<typeof TemplateRenderer> | null>(null)
const viewportContainerRef = ref<HTMLElement | null>(null)

// ===== 高频输入 rAF 合并（滑杆/取色）=====
// range/color 的 input 事件可远超帧率，每次写 overrides 都触发全量 resolve + 整树 patch。
// 按「元素+属性 / token 路径」只保留最新值、每帧落地一次；pointerup/change/keyup/beforeunload 时 flush，
// 保证松手/关取色器/关页面前最后一值必达。立即写入（色板点击后的同键写入、撤销 token）会作废同键待落地值，防旧值后到覆盖。
const pendingPropUpdates = new Map<string, () => void>()
let propUpdateRaf = 0
function flushPropUpdates() {
  if (propUpdateRaf) { cancelAnimationFrame(propUpdateRaf); propUpdateRaf = 0 }
  if (!pendingPropUpdates.size) return
  const fns = [...pendingPropUpdates.values()]
  pendingPropUpdates.clear()
  fns.forEach(fn => fn())
}
function schedulePropUpdate(key: string, apply: () => void) {
  pendingPropUpdates.set(key, apply)
  if (!propUpdateRaf) propUpdateRaf = requestAnimationFrame(flushPropUpdates)
}

const selectedIds = ref<string[]>([])
const selectedId = computed<string | null>(() => selectedIds.value.length === 1 ? selectedIds.value[0] : null)
// 最近一次点中的元素：编组整选后可用它收缩回单个元素
const lastPickedId = ref<string | null>(null)
const overrides = ref<UserOverrides>({})
const tokenOverrides = ref<Record<string, any>>({})
const animationsStopped = ref(prefs.animPaused)

// ===== 派生状态（声明提前到核心状态区：computed 惰性求值，提前声明不改变求值时机，
// 只是让各域 composable 能直接注入 activeTemplate/groupIndex/displayTemplate） =====
const activeTemplate = computed(() => draftTemplate.value || currentTemplate.value)
/** id 对应组名：点选时按它整组选中（模板显式 group 优先，否则按 id 前缀推断） */
const groupIndex = computed(() => buildGroups(activeTemplate.value?.elements))
const displayTemplate = computed<ResolvedTemplate | null>(() => {
  if (!activeTemplate.value) return null
  return resolveTemplate(activeTemplate.value, seed.value, overrides.value)
})
// 当前选中项是否同属一个编组（用于在多选面板显示编组名与「只选这一个」）
const selectedGroup = computed<string | null>(() => {
  if (selectedIds.value.length < 2) return null
  const first = groupIndex.value.get(selectedIds.value[0])
  if (!first) return null
  return selectedIds.value.every(id => groupIndex.value.get(id) === first) ? first : null
})
// 属性面板只读 resolved 值（已应用全部覆盖），保证 Canvas 与 Properties 单一数据源
const selectedEl = computed<any>(() => {
  if (!selectedId.value || !displayTemplate.value) return null
  return displayTemplate.value.elements.find(e => e.id === selectedId.value) || null
})
const selectedText = computed<any>(() => selectedEl.value?.type === 'text' ? selectedEl.value : null)
const selectedShape = computed<any>(() => selectedEl.value?.type === 'shape' ? selectedEl.value : null)
/** <input type="color"> 只认小写 #rrggbb：当前颜色取「有效填充色」（线条无填充时回落到描边色），非 hex 一律解析 */
/** rgba(...,0) 与 #rrggbb00 是「完全透底」，与 'transparent' 同权：不算当前色，让取色框回落描边色（否则透底+彩边的圆会被读成黑色） */
function isOpaqueColor(c: any): boolean {
  if (typeof c !== 'string' || !c || c === 'transparent') return false
  if (/^#[0-9a-f]{6}00$/i.test(c)) return false
  if (/rgba/i.test(c)) {
    const nums = c.match(/[\d.]+/g)
    if (nums && nums.length >= 4 && parseFloat(nums[3]) === 0) return false
  }
  return true
}
function shapeColorCss(sh: any): string {
  const raw = [sh?.fill, sh?.border?.color].find(isOpaqueColor) || ''
  const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i)
  // 模板里 fill 大量写成 '#FFFFFF'，大写值会让取色控件判非法并回显成黑色
  if (hex) return (hex[1].length === 3 ? '#' + [...hex[1]].map(c => c + c).join('') : raw.slice(0, 7)).toLowerCase()
  const nums: number[] = raw.match(/(\d+(?:\.\d+)?)/g)?.slice(0, 3).map(Number) ?? []
  if (nums.length === 3) return '#' + nums.map((n: number) => Math.round(n).toString(16).padStart(2, '0')).join('')
  return '#cccccc'
}
// ===== 元素选择器（下拉 + Tab 遍历）：让点不中的 inert/被覆盖层也能被选中 =====
const orderedElements = computed<any[]>(() => [...(displayTemplate.value?.elements || [])].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0)))
const tabOrder = computed(() => orderedElements.value.map(e => e.id))
function elIcon(e: any): IconName {
  if (e.type === 'text') return 'type'
  if (e.type === 'image') return 'image'
  if (e.type === 'overlay') return 'rainbow'
  return e.shapeKind === 'circle' ? 'circle' : e.shapeKind === 'line' ? 'minus' : 'square'
}
function elSummary(e: any) {
  if (e.type === 'text') return String(e.content || '').replace(/\s+/g, ' ').slice(0, 12) || '空文本'
  if (e.type === 'image') return typeof e.src === 'string' && e.src.startsWith('data:image/svg') ? 'SVG图案' : '图片'
  if (e.type === 'overlay') return '渐变层'
  return e.shapeKind === 'circle' ? '圆形' : e.shapeKind === 'line' ? '线条' : '色块'
}
const pickableElements = computed(() => orderedElements.value.map(e => ({ id: e.id, label: `${elSummary(e)}（${e.id}）` })))
const anySelectedLocked = computed(() => {
  const els = displayTemplate.value?.elements || []
  return selectedIds.value.length > 0 && selectedIds.value.every(id => els.find(e => e.id === id)?.locked)
})
const textColors = computed(() => {
  const colors = ['#000000', '#FFFFFF', '#334155', '#EF4444', '#3B82F6', '#10B981', '#F59E0B']
  if (activeTemplate.value?.tokens?.colors) {
    Object.values(activeTemplate.value.tokens.colors).forEach((def: any) => { if (def.options) colors.push(...def.options) })
  }
  return Array.from(new Set(colors))
})
const hasRandom = computed(() => activeTemplate.value ? JSON.stringify(activeTemplate.value).includes('"$random"') : false)
const showDevModal = ref(false)
const clipboard = ref<any[]>([])
const imageUrlInput = ref('')

// ===== 设计尺寸（属于设计本身） ≠ 画布缩放 =====
const designSize = ref({ w: 1000, h: 1000 })
const canvasRatio = ref<string>('1:1')
const pendingRatio = ref<string>('1:1')
const nativeRatio = ref<string>('1:1')
const ratioAlgorithm = ref<'expand' | 'crop' | 'scale'>('crop')
/** crop 的保边锚点（0/0.5/1）：{x:.5,y:0} = 保顶。其他算法恒居中 */
const ratioAnchor = ref({ x: 0.5, y: 0.5 })
const showRatioDialog = ref(false)
const customW = ref(1080)
const customH = ref(1080)
const nativeSize = computed(() => {
  const t = activeTemplate.value
  return {
    w: t?.canvas.defaultWidth || t?.canvas.virtualWidth || 1000,
    h: t?.canvas.defaultHeight || t?.canvas.virtualHeight || 1000
  }
})

// ===== 缩略图方案 A：真实渲染截图 =====
// 手绘 SVG 缩略图与成品天然漂移。改为：卡片滚进视口时，用离屏渲染炉（ThumbForge）把模板
// 按编辑器同一个渲染器画一遍再截图，结果存 IndexedDB；未生成前先显示模板自带的手绘 SVG 占位。
const forgeRef = ref<{ capture(tpl: Template): Promise<string> } | null>(null)
const libraryRef = ref<HTMLElement | null>(null)
const { thumbFor, observe: observeThumbs, stop: stopThumbs } = useThumbnails(forgeRef)
// 窄屏抽屉状态（<1100px 侧栏抽屉化；宽屏状态类无样式，行为不变）
const { leftOpen, rightOpen, toggleLeft, toggleRight, closePanels } = useResponsivePanels()
// 缩略图观察随 App 挂载/卸载；空格平移键监听在 useCanvasViewport 内注册（原在此一并注册）
onMounted(() => {
  observeThumbs(libraryRef.value)
})
onUnmounted(() => {
  stopThumbs()
})

// ===== 画布视口：缩放/平移/滚轮/专注模式/参考线（useCanvasViewport） =====
const {
  canvasScale, canvasOffset, isPanning, spaceHeld, focusMode, focusPanel, openFocusPanelNow,
  currentGuides, onGuidesUpdate, clearGuides, rescaleGuides,
  fitScreen, zoom, handleWheel, handleMouseDown, setFocusMode, toggleFocusPanel,
} = useCanvasViewport({ rendererRef, designSize, activeTemplate, toastMine })

// ===== 侧栏外壳：显示设置 + 分类树展开（useLibraryChrome；切模板定位 watcher 在此注册） =====
const {
  expandedGroups, expandedCategories, libraryScrollRef, activeCategory,
  tileSizes, sidebarSizes, GRID_STEPS, GRID_STYLES, showDisplayMenu,
  tileCols, tileColsClass, sidebarClass, sidebarPx,
  setTileSize, setSidebarSize, setGridStep, setGridStyle,
  toggleTemplateHidden, unhideAllTemplates, hideAllTemplates,
  togglePref, toggleAnimations, openGroup,
} = useLibraryChrome({ prefs, categories, categoryGroups, currentTemplate, draftTemplate, animationsStopped })

// ===== 选择与元素操作（useElementOps；blob 回收在素材域，惰性转发，删除时才调用） =====
const {
  handleSelectElement, shrinkToPicked, pickElement,
  handleElementsMove, handleTransformUpdate,
  setElProp, setElProps, setNumProp, setFloatProp,
  deleteSelected, duplicateSelected, copySelected, pasteClipboard,
  toggleLockSelected, reorderSelected,
  alignSelected, alignToSelection, distributeSelected,
  nudgeSelected, nudgeStep, setLineWidth,
} = useElementOps({
  selectedIds, selectedId, lastPickedId, groupIndex, activeTemplate, displayTemplate,
  overrides, clipboard, anySelectedLocked, selectedShape, designSize,
  schedulePropUpdate, pendingPropUpdates, toastMine,
  pruneOwnedBlobUrls: () => pruneOwnedBlobUrls(),
})

// ===== 属性面板分区（usePropTabs；文案框增高在文案槽域，惰性转发，切页签时才调用） =====
const { propTab, propTabs, propScrollRef, transformOpen, switchPropTab } = usePropTabs({
  selectedIds, openFocusPanelNow, growAllSlots: () => growAllSlots(),
})

// ===== 模板库：搜索/收藏/后台补齐/过滤懒渲染（useTemplateLibrary） =====
const {
  libraryView, filterCategory, filteredTemplates,
  searchQuery, searchInputRef, searchActive, SEARCH_LIMIT, searchResults,
  starSectionOpen, isStarred, toggleStar, starTemplates,
  visibleCount, pagedTemplates, filterScrollRef, filterSentinelRef, onFilterScroll,
  getTemplatesByCategory, toggleCategory, toggleGroup,
  enqueueBackgroundTemplates, backgroundTemplatesDone, invalidateSearchIndex,
} = useTemplateLibrary({
  prefs, categories, categoryGroups, templateCache,
  expandedCategories, expandedGroups, openGroup, toastMine,
})

// ===== 画布比例与设计尺寸（useCanvasRatio） =====
const {
  RATIO_OPTIONS, PLATFORM_SIZES, platformSizeLabel, applyPlatformPreset, ratioFromSize, sizeForRatio, ratioLabel,
  handleRatioChange, applyRatioChange, applyCustomSize,
} = useCanvasRatio({
  prefs, designSize, canvasRatio, pendingRatio, nativeRatio, ratioAlgorithm, ratioAnchor,
  showRatioDialog, customW, customH, nativeSize, displayTemplate, overrides,
  rescaleGuides, fitScreen, toastMine,
})

// ===== History（现有 Undo/Redo，扩展快照包含设计尺寸 + 变化描述） =====
const { history, historyIndex, pushHistory, undo, redo, jumpToHistory, suspendHistory, resumeHistory } =
  useHistory({ overrides, tokenOverrides, seed, canvasRatio, pendingRatio, ratioAlgorithm, designSize, ratioAnchor, rescaleGuides, fitScreen })

// ===== 文案槽批量编辑（useCopySlots；增高 watcher 排在 history watcher 之后，与原顺序一致） =====
const {
  copySlots, copyEditedCount, pickFromCopy, setSlotContent, revertSlot,
  moveSlotFocus, growSlot, growAllSlots, textToImage,
} = useCopySlots({ displayTemplate, overrides, selectedId, selectedIds, setElProps, toastMine, propTab })

// 换模板即清剪贴板：否则 Ctrl+V 会把上个模板复制的元素注入当前画布
watch(() => activeTemplate.value?.id, () => { clipboard.value = [] })
// 元素被删除 / 撤销后，及时清理失效选择
watch(displayTemplate, (t) => {
  if (!t) { selectedIds.value = []; return }
  const ids = new Set(t.elements.map(e => e.id))
  if (selectedIds.value.some(id => !ids.has(id))) selectedIds.value = selectedIds.value.filter(id => ids.has(id))
})

// ===== 导出编排（单张/批量/HTML）：状态与管线见 useExport =====
// 提前实例化：batchBusy 要注入下方 useAutosave（批量刷词不进草稿箱），状态须先存在
const { showExportModal, showBatchModal, batchBusy, exportBusy, batchProgress, runBatch, handleExport, handleCopyImage } = useExport({
  rendererRef, activeTemplate, displayTemplate, copySlots, selectedIds, animationsStopped,
  overrides, tokenOverrides, designSize, canvasRatio, seed, suspendHistory, resumeHistory, notify: toastMine
})

// ===== AI 复刻同款：提示词导出（displayTemplate 版 + 长 src 折占位符）与导入回灌 =====
const { cloneIntent, cloneCopied, cloneSrcFolded, cloneWarn, copyClonePrompt, restoreFoldedSrc } = useClonePrompt({ displayTemplate })

// ===== 应用内确认/命名对话框：替代 window.confirm/prompt（深色一致、不阻塞主线程、可拦全局快捷键） =====
// 提前到「我的模板」之前实例化：useUserTemplates 注入 askConfirm/askPrompt，零依赖、行为不变
const { dialog, dialogCard, closeDialog, onDialogKey, askConfirm, askPrompt } = useDialog()

// ===== 我的模板（本地库）：增删改/备份/烘焙导出 + 草稿箱选择状态，见 useUserTemplates =====
const {
  userTemplates, userSectionOpen, autosavePrompt, autosavePick, currentView,
  saveAsMyTemplate, handleImportBatch, removeUserTemplate, renameUserTemplate,
  importUserTplFileInput, exportUserTemplateJson, exportAllUserTemplates, onImportUserTplFile,
  handleBakeDownload, handleBakeCopy
} = useUserTemplates({
  activeTemplate, displayTemplate, rendererRef, selectedIds, animationsStopped,
  designSize, canvasRatio, ratioAlgorithm, ratioAnchor, seed, overrides,
  currentTemplate, draftTemplate, showDevModal, askConfirm, askPrompt, notify: toastMine
})

// ===== 编辑自动暂存：改动静默写入 localStorage，刷新后横幅一键恢复 =====
const { flushDraftNow, flushDraftOnUnload } = useAutosave({
  activeTemplate, seed, overrides, canvasRatio, designSize, ratioAlgorithm, ratioAnchor,
  batchBusy, autosavePrompt, currentView, notify: toastMine
})

// ===== 编组样式 AI 回路（useGroupStyle） =====
const {
  groupIntent, groupCopied, copyGroupPrompt,
  groupPasteOpen, groupPasteText, groupPaste,
  validateGroupPaste, applyGroupPaste, copyGroupRepair,
} = useGroupStyle({
  selectedGroup, displayTemplate, groupIndex, overrides, tokenOverrides, restoreFoldedSrc, toastMine,
})

// ===== 图片替换与本地素材库 + blob 回收（useImageAssets） =====
const {
  assetsOn, assetGroups, assetCategory, assetBusy, assetNote, assetsOpen,
  assetHelp, svgSizeHelp, selectHelp, hotkeysOpen,
  assetCategories, assetTotal, assetCatName, currentCatName,
  loadAssets, pickAsset, onImageUpload, ingestImageFile, applyImageUrl, saveUrlToAssets,
  fitImageToCanvas, pruneOwnedBlobUrls,
} = useImageAssets({
  categories, currentTemplate, draftTemplate, overrides, tokenOverrides, clipboard, history,
  selectedId, selectedEl, designSize, imageUrlInput, setElProp, setElProps, toastMine,
})

// ===== 画布拖放换图 + 粘贴截图（useCanvasDropPaste；落图复用 ingestImageFile 管线） =====
const {
  dragActive, dropKind, dropLabel, dropOverlayStyle,
  onCanvasDragEnter, onCanvasDragOver, onCanvasDragLeave, onCanvasDrop,
  armInternalPasteFallback,
} = useCanvasDropPaste({
  displayTemplate, overrides, selectedIds, selectedEl, designSize, canvasScale, canvasOffset,
  ratioAlgorithm, ratioAnchor, rendererRef, ingestImageFile, pruneOwnedBlobUrls,
  setElProps, textToImage, pasteClipboard,
  isBlocked: () => batchBusy.value || showDevModal.value || showExportModal.value || showBatchModal.value,
  toastMine,
})

// ===== Tokens 与配色（usePalette） =====
const {
  setToken, revertToken, isTokenEdited, applyPreset, isActivePreset, getTokenVal,
  colorTokenKeys, isCustomColor, paletteTitle,
  authorPresetCount, allPalettes, nearestPalette, showPaletteDiff,
  currentUserPalettes, savedPaletteView, paletteCopied, copySavedPalette,
  savePaletteAs, deletePalette, eyeDropperOk, pickFromScreen,
} = usePalette({
  prefs, overrides, tokenOverrides, activeTemplate,
  schedulePropUpdate, pendingPropUpdates, toastMine, askConfirm,
})

// ===== 模板选择 / 导入 =====
function selectTemplate(tpl: Template) {
  currentTemplate.value = tpl
  draftTemplate.value = null
  selectedIds.value = []
  overrides.value = {}
  tokenOverrides.value = {}
  const rawW = tpl.canvas.defaultWidth || tpl.canvas.virtualWidth || 1000
  const rawH = tpl.canvas.defaultHeight || tpl.canvas.virtualHeight || 1000
  // 与 handleImport 同口径：模板自带超大画布先压回安全上限（nativeSize 仍是原生坐标系，不动）
  const sz = clampDesignSize(rawW, rawH)
  if (sz.clamped) toastMine(`模板画布 ${Math.round(rawW)}×${Math.round(rawH)} 超出安全上限，已压到 ${sz.w}×${sz.h}`, { icon: 'alert-triangle' })
  const nw = sz.w, nh = sz.h
  designSize.value = { w: nw, h: nh }
  nativeRatio.value = ratioFromSize(nw, nh)
  canvasRatio.value = nativeRatio.value
  pendingRatio.value = nativeRatio.value
  if (nativeRatio.value === 'custom') { customW.value = nw; customH.value = nh }
  ratioAlgorithm.value = 'crop'
  ratioAnchor.value = { x: 0.5, y: 0.5 }
  // 所见即所得：选中固定用默认种子，画布随机装饰与缩略图一致；想换一批用「风格」里的随机按钮
  seed.value = DEFAULT_SEED
  history.value = []
  historyIndex.value = -1
  pushHistory()
  nextTick(() => fitScreen())
}
function randomizeSeed() { seed.value = Math.random().toString(36).substring(2, 10) }

// ===== 重置为原模板：丢弃全部改动（换色/元素编辑/比例），先压历史，Ctrl+Z 可反悔 =====
const editCount = computed(() => {
  const o = overrides.value
  let n = Object.keys(o.tokens || {}).length
    + (o.added?.length || 0) + (o.deleted?.length || 0) + (o.locked?.length || 0)
  const els = o.elements || {}
  for (const id of Object.keys(els)) n += Object.keys(els[id] || {}).length
  if (o.order?.length) n++
  if (canvasRatio.value !== nativeRatio.value || designSize.value.w !== nativeSize.value.w || designSize.value.h !== nativeSize.value.h) n++
  return n
})
async function resetToOriginal() {
  const n = editCount.value
  if (!n) return
  if (!(await askConfirm('确定重置为原模板？', `将丢弃 ${n} 处改动（换色、元素编辑、画布比例/尺寸）。\n重置后可按 Ctrl+Z 撤销本次重置。`, '重置'))) return
  pushHistory()
  overrides.value = {}
  tokenOverrides.value = {}
  canvasRatio.value = nativeRatio.value
  pendingRatio.value = nativeRatio.value
  const resetSz = clampDesignSize(nativeSize.value.w, nativeSize.value.h)
  designSize.value = { w: resetSz.w, h: resetSz.h }
  ratioAlgorithm.value = 'crop'
  ratioAnchor.value = { x: 0.5, y: 0.5 }
  if (nativeRatio.value === 'custom') { customW.value = nativeSize.value.w; customH.value = nativeSize.value.h }
  selectedIds.value = []
  nextTick(() => fitScreen())
  toastMine('已重置为原模板，Ctrl+Z 可撤销重置', { icon: 'rotate-ccw' })
}

// 导入前保护：草稿存在或有未保存修改时，弹窗内先确认再覆盖
const unsavedNote = computed<string | null>(() => {
  const o = overrides.value as any
  const edited = !!(Object.keys(o?.elements || {}).length || o?.added?.length || o?.deleted?.length || o?.order?.length || Object.keys(tokenOverrides.value || {}).length)
  if (draftTemplate.value) return `当前是草稿「${draftTemplate.value.name}」，导入会替换为新草稿${edited ? '，且草稿上的修改会丢失' : ''}。`
  return edited ? '当前模板有未保存的修改，导入会清空它们。' : null
})
function exitDraft() {
  draftTemplate.value = null
  selectedIds.value = []
  overrides.value = {}
  tokenOverrides.value = {}
  cloneWarn.value = ''
  history.value = []
  historyIndex.value = -1
  pushHistory() // 与 handleImport 同口径：退出草稿后的基线入栈，首步 Ctrl+Z 有迹可循
}

function handleImport(data: any) {
  const missing = restoreFoldedSrc(data)
  cloneWarn.value = missing.length ? `占位符图片回灌失败（当前模板没有这些元素 id）：${missing.slice(0, 5).join('、')}，相应位置已换成灰框占位，导出前记得补图` : ''
  draftTemplate.value = data
  currentTemplate.value = null
  selectedIds.value = []
  overrides.value = {}
  tokenOverrides.value = {}
  const rawW = data?.canvas?.defaultWidth || data?.canvas?.virtualWidth || 1000
  const rawH = data?.canvas?.defaultHeight || data?.canvas?.virtualHeight || 1000
  // 导入的模板自带 canvas 尺寸不经「自定义尺寸」守卫，这里同样压回安全上限，否则大剂量/超大模板直接把导出内存打爆
  const sz = clampDesignSize(rawW, rawH)
  if (sz.clamped) toastMine(`导入模板画布 ${Math.round(rawW)}×${Math.round(rawH)} 超出安全上限，已压到 ${sz.w}×${sz.h}`, { icon: 'alert-triangle' })
  const nw = sz.w, nh = sz.h
  designSize.value = { w: nw, h: nh }
  nativeRatio.value = ratioFromSize(nw, nh)
  canvasRatio.value = nativeRatio.value
  pendingRatio.value = nativeRatio.value
  if (nativeRatio.value === 'custom') { customW.value = nw; customH.value = nh }
  ratioAlgorithm.value = 'crop'
  ratioAnchor.value = { x: 0.5, y: 0.5 }
  showDevModal.value = false
  history.value = []
  historyIndex.value = -1
  pushHistory()
  nextTick(() => fitScreen())
}

// 侧栏点缩略图的统一入口：有改动时先问一句，确认后改动落草稿箱再切换（重选同一张也一样保护）
async function pickTemplate(tpl: Template) {
  if (editCount.value > 0) {
    const cur = draftTemplate.value || currentTemplate.value
    if (cur) {
      const same = !draftTemplate.value && cur.id === tpl.id
      const ok = await askConfirm(
        same ? `重新选「${tpl.name}」？` : `换到「${tpl.name}」？`,
        `当前画面有 ${editCount.value} 处改动。继续的话改动会存入草稿箱，画布顶部横幅随时可点名找回（刷新也不丢）；取消则留在原地。`,
        same ? '重新选（改动进草稿箱）' : '继续（改动进草稿箱）'
      )
      if (!ok) return
    }
  }
  await flushDraftNow()
  selectTemplate(tpl)
  if (containsBlobUrl(tpl)) toastMine('这个模板里有临时图片地址（blob:），多半已失效，画面缺图处请重新上传', { icon: 'alert-triangle' })
}

async function restoreAutosave() {
  const a = autosavePrompt.value[autosavePick.value] || autosavePrompt.value[0]
  if (!a) return
  await flushDraftNow() // 恢复别的草稿前，当前画面的改动照样进草稿箱，不白丢
  const fresh = (templateCache.value as Record<string, Template[]>)[a.tpl.category]?.find(x => x.id === a.tpl.id)
  // 草稿坐标系以存草稿时的模板画布为准：库里同 id 模板画布尺寸若已变，用草稿自带 tpl 当底，patch 才不套错系
  const freshSameCanvas = fresh
    && (fresh.canvas.defaultWidth || fresh.canvas.virtualWidth) === (a.tpl.canvas.defaultWidth || a.tpl.canvas.virtualWidth)
    && (fresh.canvas.defaultHeight || fresh.canvas.virtualHeight) === (a.tpl.canvas.defaultHeight || a.tpl.canvas.virtualHeight)
  selectTemplate(freshSameCanvas ? fresh : a.tpl)
  overrides.value = JSON.parse(JSON.stringify(a.overrides || {}))
  tokenOverrides.value = { ...(a.overrides?.tokens || {}) }
  seed.value = a.seed
  // 恢复画布状态；旧草稿没有 view 时 selectTemplate 已设原生尺寸/比例/居中锚点作默认
  if (a.view) {
    const sz = clampDesignSize(a.view.designSize.w, a.view.designSize.h)
    designSize.value = { w: sz.w, h: sz.h }
    canvasRatio.value = a.view.canvasRatio
    pendingRatio.value = a.view.canvasRatio
    ratioAlgorithm.value = a.view.ratioAlgorithm
    ratioAnchor.value = { ...a.view.ratioAnchor }
    if (a.view.canvasRatio === 'custom') { customW.value = sz.w; customH.value = sz.h }
    nextTick(() => fitScreen())
  }
  autosavePrompt.value = autosavePrompt.value.filter(d => d !== a)
  autosavePick.value = 0
  toastMine(containsBlobUrl(a.overrides) || containsBlobUrl(a.tpl)
    ? '已恢复上次编辑，但草稿里有临时图片（blob:）多半已失效，缺图处请重新上传'
    : '已恢复上次编辑', { icon: 'history' })
}
function dismissAutosave() {
  const a = autosavePrompt.value[autosavePick.value] || autosavePrompt.value[0]
  if (!a) return
  clearAutosave(a.tpl.id)
  autosavePrompt.value = autosavePrompt.value.filter(d => d !== a)
  autosavePick.value = 0
}

// ===== 坏图可见化：画布右上角常驻角标（打包版不静默），点开列出元素 id、一键选中跳图片面板 =====
const brokenImages = ref<string[]>([])
const brokenListOpen = ref(false)
function onBrokenImages(ids: string[]) {
  brokenImages.value = ids
  if (!ids.length) brokenListOpen.value = false
}
function jumpToBrokenImage(id: string) {
  selectedIds.value = [id]
  propTab.value = 'element'
  nextTick(() => propScrollRef.value?.scrollTo(0, 0))
}

// ===== SVG 源码编辑弹窗（仅内联 SVG data URI 可入） =====
const svgEditor = ref<{ id: string; src: string } | null>(null)
function isSvgSrc(s: any): boolean {
  return typeof s === 'string' && (s.startsWith('data:image/svg') || (s.startsWith('data:') && s.includes('svg+xml')))
}
function onSvgApply(uri: string) {
  if (svgEditor.value) setElProps(svgEditor.value.id, { src: uri })
  svgEditor.value = null
}

const BASE_FONTS_STACK = 'Helvetica, Arial, sans-serif'
const elementFontGroups = computed(() => buildFontGroups(selectedText.value?.fontFamily))
function handleOverrideUpdate(val: UserOverrides) { overrides.value = val }

// ===== 全局键盘（useEditorKeyboard；监听在下方 onMounted 注册） =====
const { handleKeydown } = useEditorKeyboard({
  assetHelp, svgSizeHelp, selectHelp, hotkeysOpen, showRatioDialog, pendingRatio, canvasRatio,
  showBatchModal, batchBusy, showExportModal, exportBusy, showDevModal, svgEditor,
  tabOrder, selectedId, selectedIds, searchInputRef, canvasScale, focusMode,
  undo, redo, handleSelectElement, zoom, fitScreen, togglePref, setFocusMode,
  deleteSelected, copySelected, duplicateSelected, nudgeSelected,
  // Ctrl+V 不在 keydown 直接粘贴：keydown 看不到剪贴板，先武装兜底，
  // 紧随的 paste 事件（useCanvasDropPaste）按内容分发——含图片落图，否则内部元素粘贴；
  // paste 事件没来时兜底照常内部粘贴。工具栏粘贴按钮仍直连 pasteClipboard。
  pasteClipboard: armInternalPasteFallback,
})

// ===== 侧栏面板 ctx：把共享状态与动作按名绑给 LibraryPanel / PropertiesPanel =====
// ref/computed 经 bindPanelCtx 解包，面板内 ctx.xxx 读写与原 App 内直接读写同义；
// 模板 ref 改走 setXxx 函数 ref，元素仍回填到同一批 ref（libraryRef/searchInputRef 等）。
const libraryCtx = bindPanelCtx<LibraryPanelCtx>({
  focusMode, sidebarClass, closePanels, showDisplayMenu, tileSizes,
  prefs, setTileSize, sidebarSizes, setSidebarSize, togglePref,
  GRID_STEPS, setGridStep, GRID_STYLES, setGridStyle, currentGuides,
  clearGuides, sidebarPx, tileCols, tileColsClass, libraryView, filterCategory,
  categoryGroups, searchQuery, searchActive, searchResults, SEARCH_LIMIT,
  currentTemplate, draftTemplate, pickTemplate, thumbFor, toggleStar,
  isStarred, starTemplates, starSectionOpen, userTemplates, userSectionOpen,
  importUserTplFileInput, exportAllUserTemplates, onImportUserTplFile, removeUserTemplate, exportUserTemplateJson,
  expandedGroups, toggleGroup, activeCategory, expandedCategories, toggleCategory,
  getTemplatesByCategory, pagedTemplates, onFilterScroll, visibleCount, filteredTemplates,
  setLibraryRef: (el: any) => { libraryRef.value = el },
  setSearchInputRef: (el: any) => { searchInputRef.value = el },
  setLibraryScrollRef: (el: any) => { libraryScrollRef.value = el },
  setImportUserTplFileInput: (el: any) => { importUserTplFileInput.value = el },
  setFilterScrollRef: (el: any) => { filterScrollRef.value = el },
  setFilterSentinelRef: (el: any) => { filterSentinelRef.value = el },
})

const propertiesCtx = bindPanelCtx<PropertiesPanelCtx>({
  focusMode, focusPanel, sidebarClass, showDevModal, closePanels,
  propTabs, propTab, switchPropTab, copyEditedCount, copySlots,
  selectedId, pickFromCopy, revertSlot, textToImage, setSlotContent,
  growSlot, moveSlotFocus, pickableElements, pickElement, selectedIds,
  selectedEl, selectedText, selectedShape, elIcon, elSummary,
  transformOpen, setNumProp, setFloatProp, setElProp, shapeColorCss,
  isSvgSrc, svgEditor, setLineWidth, assetsOn, assetsOpen,
  assetHelp, svgSizeHelp, selectHelp, assetCategories, assetCategory,
  assetBusy, assetNote, assetTotal, assetGroups, assetCatName,
  loadAssets, onImageUpload, pickAsset, imageUrlInput, applyImageUrl,
  saveUrlToAssets, fitImageToCanvas, textColors, elementFontGroups, BASE_FONTS_STACK,
  selectedGroup, shrinkToPicked, groupIntent, groupCopied, copyGroupPrompt,
  groupPasteOpen, groupPasteText, groupPaste, validateGroupPaste, applyGroupPaste,
  copyGroupRepair, duplicateSelected, deleteSelected, activeTemplate, displayTemplate,
  hasRandom, seed, randomizeSeed, authorPresetCount, allPalettes,
  isActivePreset, applyPreset, paletteTitle, currentUserPalettes, deletePalette,
  savePaletteAs, savedPaletteView, paletteCopied, copySavedPalette, showPaletteDiff,
  nearestPalette, colorTokenKeys, getTokenVal, setToken, isTokenEdited,
  revertToken, isCustomColor, pickFromScreen, eyeDropperOk, cloneIntent,
  cloneCopied, cloneSrcFolded, cloneWarn, copyClonePrompt, saveAsMyTemplate,
  showBatchModal, showExportModal,
  setPropScrollRef: (el: any) => { propScrollRef.value = el },
})

// 首屏加载与全局监听：resize/fullscreenchange/空格键监听已随视口域注册，
// 这里保留键盘、合并值 flush（beforeunload 先于草稿抢写）与首屏模板加载，顺序不变。
onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)
  // 合并中的滑杆/取色值在交互结束/关页前必须落地（beforeunload 注册在草稿抢写之前，先落地再存草稿）
  window.addEventListener('pointerup', flushPropUpdates)
  window.addEventListener('keyup', flushPropUpdates)
  document.addEventListener('change', flushPropUpdates)
  window.addEventListener('beforeunload', flushPropUpdates)
  window.addEventListener('beforeunload', flushDraftOnUnload)
  const keys = Object.keys(CATEGORY_REGISTRY) as TemplateCategory[]
  // 懒加载后首屏只等第一分类就选中模板，其余分类 idle 分片后台补齐（列表/搜索随到随显），
  // 不再 Promise.all 全量拉 33 分类与首交互抢资源；切分类/搜索时插队（见 useTemplateLibrary 的后台加载器）
  const firstCat = keys[0]
  templateCache.value[firstCat] = await loadTemplatesByCategory(firstCat)
  if (templateCache.value[firstCat]?.length > 0) selectTemplate(templateCache.value[firstCat][0])
  enqueueBackgroundTemplates(keys.slice(1))
  void backgroundTemplatesDone.then(() => { invalidateSearchIndex() }) // 补齐前若已搜过，索引是残缺的，作废重建
  const pending = loadAutosaves()
  if (pending.length) { autosavePrompt.value = pending; autosavePick.value = 0 }
  // 「我的模板」整串读坏时出声：原始串已挪进备份键，别让人在不知情时用一次「另存」把它覆盖掉
  const loadErr = takeUserTemplatesLoadError()
  if (loadErr) {
    const n = peekCorruptBackup()
    toastMine(`${loadErr}。原始内容已备份到本机键 cover-maker.userTemplates.corrupt${n ? `（约 ${Math.round(n / 1024)}KB）` : ''}，先在浏览器控制台用 localStorage.getItem('cover-maker.userTemplates.corrupt') 取出，别急着另存新模板`, { icon: 'alert-triangle' })
  }
  nextTick(() => fitScreen())
})
onUnmounted(() => {
  window.removeEventListener('pointerup', flushPropUpdates)
  window.removeEventListener('keyup', flushPropUpdates)
  document.removeEventListener('change', flushPropUpdates)
  window.removeEventListener('beforeunload', flushPropUpdates)
  if (propUpdateRaf) cancelAnimationFrame(propUpdateRaf)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('beforeunload', flushDraftOnUnload)
})
</script>
