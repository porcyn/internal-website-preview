/**
 * Traffy Fondue Bot Studio — Action Pipeline & Flex Message Guard
 * Manages action sequences, waterfall execution, payload formatting, and the 48KB LINE Ceiling
 * Strictly adheres to WCAG 2.2 AAA Contrast (>= 7:1) and Target Size (>= 44x44px) standards.
 */

class ActionPipelineManager {
  constructor() {
    this.currentActionList = [];
    this.currentActionId = null;
    this.fixContext = null;
    this.LINE_FLEX_CEILING_BYTES = 48000; // guardFlexCarouselSize threshold
  }

  setFixContext(ctx) {
    this.fixContext = ctx || null;
  }

  clearFixContext() {
    this.fixContext = null;
    if (this.currentActionId != null) {
      this.renderPipeline(this.currentActionId, this.currentActionList, 'action-pipeline-container');
    }
  }

  scrollToHighlightedStep() {
    const el = document.getElementById('action-pipeline-highlighted-step');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  returnToSimulatorAutotest() {
    this.fixContext = null;
    if (window.app && typeof window.app.switchTab === 'function') {
      window.app.switchTab('simulator');
    }
    if (window.lineSimulator) {
      if (typeof window.lineSimulator.switchInspectorTab === 'function') {
        window.lineSimulator.switchInspectorTab('autotest');
      }
      if (typeof window.lineSimulator.handleManualAutotest === 'function') {
        window.lineSimulator.handleManualAutotest();
      }
    }
  }

  // Calculate UTF-8 byte size accurately for LINE API Limits
  calculateByteLength(val) {
    if (!val) return 0;
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    return new TextEncoder().encode(str).length;
  }

  renderPipeline(actionId, actions, containerId) {
    this.currentActionId = actionId;
    this.currentActionList = actions || [];
    const container = document.getElementById(containerId);
    if (!container) return;

    // 1. Update Linked State Triggers Bar
    this.updateLinkedStateContext(actionId);

    // 2. Empty State Handling
    if (this.currentActionList.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-8 sm:p-12 text-center shadow-2xs space-y-4">
          <div class="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center mx-auto" aria-hidden="true">
            <i data-lucide="layers" class="w-7 h-7"></i>
          </div>
          <div class="space-y-1 max-w-md mx-auto">
            <h3 class="text-sm sm:text-base font-bold text-slate-900">ยังไม่มีขั้นตอนการทำงานในชุดคำสั่ง ${actionId}</h3>
            <p class="text-xs text-slate-700 font-medium leading-relaxed">
              ชุดคำสั่งนี้ยังว่างอยู่ คุณสามารถเพิ่มขั้นตอนแรกได้ เช่น ให้บอทตอบข้อความ ล้างหน่วยความจำ หรือยิง Webhook
            </p>
          </div>
          <div class="pt-2">
            <button type="button" class="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer shadow-2xs transition-all inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2" onclick="window.app.showNewActionModal(${actionId})" aria-label="เพิ่มขั้นตอนการทำงานแรกในชุดคำสั่ง ${actionId}">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>เพิ่ม Action แรกในชุดคำสั่งนี้</span>
            </button>
          </div>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    // 3. Calculate Overall Metrics
    let totalBytes = 0;
    this.currentActionList.forEach(act => {
      totalBytes += this.calculateByteLength(act.flexPayload || act.payload || '');
    });
    const isOverallOverCeiling = totalBytes > this.LINE_FLEX_CEILING_BYTES;

    // 4. Render Pipeline Execution Timeline
    const activeFix = this.fixContext && String(this.fixContext.actionId) === String(actionId) ? this.fixContext : null;
    const fixBannerHtml = activeFix ? (
      activeFix.resolved ? `
        <div id="action-pipeline-fix-banner" class="rounded-2xl border-2 border-[#047857] bg-[#ecfdf5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3" role="status" aria-live="polite">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded text-xs font-bold bg-[#d1fae5] text-[#064e3b] border border-[#047857]">แก้ไขแล้ว</span>
              <strong class="text-sm font-bold text-[#022c22]">ลบขั้นตอนที่มีปัญหาเรียบร้อยแล้ว</strong>
            </div>
            <p class="text-xs text-[#064e3b] font-medium m-0 leading-relaxed">
              กดปุ่มด้านขวาเพื่อกลับไปรัน Autotest ใหม่ใน LINE Simulator และปลดล็อกปุ่มนำขึ้นระบบจริง
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" class="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-[#065f46] hover:bg-[#064e3b] text-white cursor-pointer inline-flex items-center gap-1.5 transition-colors" onclick="window.actionPipeline.returnToSimulatorAutotest()">
              <i data-lucide="shield-check" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
              <span>กลับไปตรวจซ้ำใน Simulator</span>
            </button>
          </div>
        </div>
      ` : `
        <div id="action-pipeline-fix-banner" class="rounded-2xl border-2 border-[#be123c] bg-[#fff1f2] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3" role="alert">
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded text-xs font-bold bg-[#ffe4e6] text-[#881337] border border-[#be123c]">จุดที่ Autotest ตรวจพบ</span>
              <strong class="text-sm font-bold text-[#4c0519]">${this.escapeHtml(activeFix.ruleTitle || 'พบข้อผิดพลาดใน Action List นี้')}</strong>
            </div>
            <p class="text-xs text-[#881337] font-semibold m-0 leading-relaxed">${this.escapeHtml(activeFix.detail || '')}</p>
            <p class="text-xs text-[#0f172a] font-bold m-0 pt-0.5 leading-relaxed">วิธีแก้: ${this.escapeHtml(activeFix.hint || '')}</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap shrink-0">
            <button type="button" class="min-h-[44px] px-3.5 rounded-xl text-xs font-bold bg-[#9f1239] hover:bg-[#881337] text-white cursor-pointer inline-flex items-center gap-1.5 transition-colors" onclick="window.actionPipeline.scrollToHighlightedStep()">
              <i data-lucide="arrow-down" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
              <span>เลื่อนไปจุดที่ต้องแก้</span>
            </button>
            <button type="button" class="min-h-[44px] px-3.5 rounded-xl text-xs font-bold bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-[1.5px] border-[#475569] cursor-pointer inline-flex items-center gap-1.5 transition-colors" onclick="window.actionPipeline.returnToSimulatorAutotest()">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
              <span>กลับไปตรวจซ้ำ</span>
            </button>
            <button type="button" class="min-w-[44px] min-h-[44px] rounded-xl text-[#881337] hover:bg-[#ffe4e6] flex items-center justify-center cursor-pointer" onclick="window.actionPipeline.clearFixContext()" aria-label="ปิดแถบแนะนำการแก้ไข">
              <i data-lucide="x" class="w-4 h-4" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      `
    ) : '';

    let html = `
      <div class="space-y-4">
        ${fixBannerHtml}
        <!-- Pipeline Sub-header / Metrics Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 text-xs">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-bold text-slate-900">ลำดับการทำงาน (Waterfall Pipeline):</span>
            <span class="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-slate-900 text-white">
              ${this.currentActionList.length} ขั้นตอน
            </span>
            <span class="text-slate-500 font-medium">ประมวลผลเรียงจากบนลงล่าง (ลำดับ 1 → ${this.currentActionList.length})</span>
          </div>
          <div class="flex items-center gap-2 flex-wrap text-xs">
            <span class="text-slate-500 font-medium">ขนาด Payload รวม:</span>
            <span class="font-mono font-bold px-2 py-0.5 rounded-lg ${isOverallOverCeiling ? 'bg-rose-100 text-rose-950 border border-rose-300' : 'bg-slate-100 text-slate-800 border border-slate-200'}">
              ${totalBytes.toLocaleString()} bytes
            </span>
            <span class="text-slate-400 font-mono text-[11px]">/ 48,000 bytes</span>
          </div>
        </div>

        <!-- Action Step Cards with Connected Flow Lines -->
        <div class="flex flex-col">
    `;

    this.currentActionList.forEach((act, idx) => {
      const byteCount = this.calculateByteLength(act.flexPayload || act.payload || '');
      const isOverCeiling = byteCount > this.LINE_FLEX_CEILING_BYTES;
      const isFirst = idx === 0;
      const isLast = idx === this.currentActionList.length - 1;

      const isFixTargetStep = Boolean(activeFix && !activeFix.resolved && activeFix.stepActionId != null && Number(act.actionID) === Number(activeFix.stepActionId));

      html += `
        <!-- Step #${idx + 1} Card -->
        <div ${isFixTargetStep ? 'id="action-pipeline-highlighted-step"' : ''} class="${isFixTargetStep ? 'bg-[#fff1f2]/60 rounded-2xl sm:rounded-3xl border-2 border-[#be123c] ring-2 ring-[#fecdd3]' : 'bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-slate-300'} p-5 sm:p-6 shadow-2xs space-y-4 transition-all focus-within:border-slate-400">
          <!-- Card Header: Step Order, Action Type, Notification, Standard System Toolbar -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b ${isFixTargetStep ? 'border-[#fda4af]' : 'border-slate-200'}">
            <div class="flex items-center gap-2.5 flex-wrap">
              <span class="w-7 h-7 rounded-lg ${isFixTargetStep ? 'bg-[#9f1239]' : 'bg-slate-900'} text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs" title="ลำดับขั้นตอนที่ ${idx + 1}">
                ${idx + 1}
              </span>
              ${isFixTargetStep
                ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-[#ffe4e6] text-[#881337] border border-[#be123c]">จุดที่ต้องแก้ไข (Autotest)</span>'
                : ''}
              <span class="px-3 py-1 rounded-full text-xs font-bold ${this.getActionTypeBadgeClass(act.actionType)} border">
                ${this.getActionTypeLabel(act.actionType)}
              </span>
              ${act.notification_disabled
                ? '<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-300 inline-flex items-center gap-1.5"><i data-lucide="bell-off" class="w-3.5 h-3.5 text-slate-500"></i><span>ส่งแบบเงียบ</span></span>'
                : '<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-950 border border-amber-300 inline-flex items-center gap-1.5"><i data-lucide="bell" class="w-3.5 h-3.5 text-amber-700"></i><span>เปิดเสียงปกติ</span></span>'}
              ${isOverCeiling
                ? '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-950 border border-rose-300 inline-flex items-center gap-1.5"><i data-lucide="alert-triangle" class="w-3.5 h-3.5 text-rose-700"></i><span>เกินเพดาน 48KB</span></span>'
                : ''}
            </div>

            <!-- Standard System Toolbar Group (Segmented Reorder + Secondary Actions, WCAG 2.2 AAA >= 44x44px target) -->
            <div class="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <!-- Reorder Segmented Track -->
              <div class="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200" role="group" aria-label="ปรับลำดับขั้นตอน">
                <button type="button" class="min-h-[44px] min-w-[44px] p-2 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-white hover:shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  title="ย้ายขั้นตอนขึ้น (ประมวลผลก่อน)" onclick="window.actionPipeline.moveStep(${idx}, -1)" ${isFirst ? 'disabled' : ''} aria-label="ย้ายขั้นตอนขึ้น">
                  <i data-lucide="chevron-up" class="w-4 h-4"></i>
                </button>
                <div class="h-5 w-px bg-slate-300 mx-0.5" aria-hidden="true"></div>
                <button type="button" class="min-h-[44px] min-w-[44px] p-2 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-white hover:shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  title="ย้ายขั้นตอนลง (ประมวลผลหลัง)" onclick="window.actionPipeline.moveStep(${idx}, 1)" ${isLast ? 'disabled' : ''} aria-label="ย้ายขั้นตอนลง">
                  <i data-lucide="chevron-down" class="w-4 h-4"></i>
                </button>
              </div>

              <!-- Edit Action Button (WCAG 2.2 AAA >= 44px target) -->
              <button type="button" class="min-h-[44px] px-3.5 rounded-xl text-xs font-bold bg-white text-slate-800 hover:text-slate-950 hover:bg-slate-50 border border-slate-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                onclick="window.app.editAction(${act.actionID})" aria-label="แก้ไขข้อมูลขั้นตอนที่ ${idx + 1}">
                <i data-lucide="pencil" class="w-3.5 h-3.5 text-slate-600"></i>
                <span>แก้ไข</span>
              </button>

              <!-- Delete Action Button (WCAG 2.2 AAA >= 44px target) -->
              <button type="button" class="min-h-[44px] min-w-[44px] p-2 rounded-xl text-xs font-semibold text-rose-700 hover:text-rose-900 hover:bg-rose-50 border border-rose-300 transition-all flex items-center justify-center cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-800"
                onclick="window.actionPipeline.deleteStep(${act.actionID})" aria-label="ลบขั้นตอนที่ ${idx + 1}" title="ลบขั้นตอนคำสั่งนี้">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- Card Content / Formatted Payload -->
          <div>
            ${this.renderActionPreview(act, idx)}
          </div>

          <!-- Card Footer: Metadata & Payload Meter -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 text-xs text-slate-500 border-t border-slate-100 font-medium">
            <div class="flex items-center gap-2">
              <span>รหัสคำสั่ง (Action ID):</span>
              <span class="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-xs border border-slate-200">${act.actionID}</span>
            </div>
            <div class="flex items-center gap-2">
              <span>ขนาดข้อมูลของขั้นตอนนี้:</span>
              <span class="font-mono font-bold ${isOverCeiling ? 'text-rose-950 bg-rose-100 px-2 py-0.5 rounded border border-rose-300' : 'text-slate-800'}">
                ${byteCount.toLocaleString()} bytes
              </span>
              <span class="text-slate-400 font-mono text-[11px]">/ 48,000 bytes</span>
            </div>
          </div>
        </div>
      `;

      // Flow Connector between steps
      if (!isLast) {
        html += `
          <div class="flex items-center justify-center my-2.5 relative" aria-hidden="true">
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="h-full w-0.5 bg-slate-200"></div>
            </div>
            <div class="relative px-3 py-1 bg-white border border-slate-200 rounded-full text-[10.5px] font-bold text-slate-600 shadow-2xs flex items-center gap-1.5">
              <i data-lucide="arrow-down" class="w-3 h-3 text-slate-500"></i>
              <span>ดำเนินการขั้นตอนถัดไป (Step ${idx + 2})</span>
            </div>
          </div>
        `;
      }
    });

    // End of Waterfall Pipeline Pill
    html += `
        </div>
        <div class="flex items-center justify-center pt-2 pb-1">
          <div class="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-semibold text-emerald-900 flex items-center gap-1.5 shadow-2xs">
            <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600"></i>
            <span>สิ้นสุดลำดับคำสั่ง (บอทจะส่งข้อความหาผู้ใช้พร้อมกัน)</span>
          </div>
        </div>
      </div>
    `;

    container.innerHTML = html;
    if (window.lucide) lucide.createIcons();
    if (activeFix && !activeFix.resolved && activeFix.stepActionId != null) {
      setTimeout(() => this.scrollToHighlightedStep(), 120);
    }
  }

  // Update dynamic linked states in top control bar
  updateLinkedStateContext(actionId) {
    const stateContextEl = document.getElementById('action-pipeline-state-context');
    if (!stateContextEl) return;

    const allStates = window.app?.states || [];
    const callingStates = allStates.filter(s => s.actionListID === actionId);

    if (callingStates.length > 0) {
      stateContextEl.innerHTML = `
        <span class="font-bold text-slate-900 flex items-center gap-1.5 shrink-0">
          <i data-lucide="git-commit" class="w-3.5 h-3.5 text-blue-700"></i>
          <span>เรียกใช้งานโดย State ในผังบทสนทนา:</span>
        </span>
        ${callingStates.map(st => `
          <button type="button" class="min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-950 border border-blue-300 hover:bg-blue-100 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900" onclick="window.app.showStateInspectorById(${st.stateID})" title="คลิกเพื่อดู State ${st.stateID} ในผังคำตอบและข้อความ" aria-label="ดูรายละเอียด State ${st.stateID} (${st.stateName || st.questionName}) ในผัง">
            <span class="font-mono text-blue-800">${st.stateID}</span>
            <span>${this.escapeHtml(st.stateName || st.questionName || 'State')}</span>
            <i data-lucide="arrow-up-right" class="w-3 h-3 text-blue-700"></i>
          </button>
        `).join('')}
      `;
    } else {
      stateContextEl.innerHTML = `
        <span class="text-slate-600 flex items-center gap-1.5">
          <i data-lucide="info" class="w-3.5 h-3.5 text-slate-500"></i>
          <span>ชุดคำสั่งนี้ยังไม่ถูกเชื่อมโยงกับ State ใดในผัง (สามารถเลือก Action List ID นี้ได้จากแท็บผังคำตอบ)</span>
        </span>
      `;
    }
  }

  getActionTypeLabel(type) {
    switch (type) {
      case 'replyBackToUser':
      case 'text': return 'ส่งข้อความตอบกลับ (Text Message)';
      case 'flexPayload': return 'การ์ดเมนู (Flex Message)';
      case 'carousel-chunked': return 'การ์ดเลื่อนหลายใบ (Carousel)';
      case 'api-call':
      case 'calling': return 'เรียก API ภายนอก (Webhook)';
      case 'clearRedis': return 'ล้างหน่วยความจำชั่วคราว (Clear Session)';
      case 'switch':
      case 'switch-v2': return 'สลับสถานะบทสนทนา (Switch State)';
      default: return type || 'คำสั่งการทำงาน';
    }
  }

  getActionTypeBadgeClass(type) {
    switch (type) {
      case 'replyBackToUser':
      case 'text': return 'bg-emerald-50 text-emerald-950 border-emerald-300';
      case 'flexPayload': return 'bg-cyan-50 text-cyan-950 border-cyan-300';
      case 'carousel-chunked': return 'bg-purple-50 text-purple-950 border-purple-300';
      case 'api-call':
      case 'calling': return 'bg-amber-50 text-amber-950 border-amber-300';
      case 'clearRedis': return 'bg-indigo-50 text-indigo-950 border-indigo-300';
      case 'switch':
      case 'switch-v2': return 'bg-blue-50 text-blue-950 border-blue-300';
      default: return 'bg-slate-100 text-slate-900 border-slate-300';
    }
  }

  renderActionPreview(act, idx) {
    // 1. Text Message with Chat Bubble Preview & Character Count
    if (act.actionType === 'replyBackToUser' || act.actionType === 'text') {
      const textContent = act.payload || '';
      const charCount = textContent.length;
      let quickReplies = [];
      if (act.quickReplyPayload) {
        try {
          const parsed = typeof act.quickReplyPayload === 'object' ? act.quickReplyPayload : JSON.parse(act.quickReplyPayload);
          quickReplies = parsed?.items || (Array.isArray(parsed) ? parsed : []);
        } catch (e) {}
      }

      return `
        <div class="space-y-2">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-800 flex items-center gap-1.5">
              <i data-lucide="message-square" class="w-4 h-4 text-slate-600"></i>
              <span>ข้อความที่จะส่งตอบกลับหาผู้ใช้:</span>
            </span>

            <!-- System Segmented Track for Message Actions -->
            <div class="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
              <div class="inline-flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-semibold">
                <button type="button" class="min-h-[44px] px-3 py-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-white hover:shadow-2xs transition-all flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  onclick="window.actionPipeline.toggleFormatText(${idx})" id="btn-toggle-format-${idx}" title="สลับการแสดงผลแบบขึ้นบรรทัดใหม่อ่านง่าย กับ รูปแบบเดิมในฐานข้อมูล (¶¶)">
                  <i data-lucide="align-left" class="w-3.5 h-3.5 text-slate-600"></i>
                  <span id="label-toggle-format-${idx}"><span class="hidden sm:inline">จัดรูปแบบอ่านง่าย</span><span class="sm:hidden">จัดรูปแบบ</span></span>
                </button>
                <button type="button" class="min-h-[44px] px-3 py-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-white hover:shadow-2xs transition-all flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  onclick="window.actionPipeline.copyStepPayload(${idx})" title="คัดลอกข้อความ">
                  <i data-lucide="copy" class="w-3.5 h-3.5 text-slate-600"></i>
                  <span>คัดลอก</span>
                </button>
                <div class="h-5 w-px bg-slate-300 mx-0.5" aria-hidden="true"></div>
                <button type="button" class="min-h-[44px] px-3 py-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-white hover:shadow-2xs transition-all flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  onclick="window.app.showPayloadModal('ข้อความตอบกลับ Action ${act.actionID}', window.actionPipeline.currentActionList[${idx}]?.payload || '')" title="เปิดใน JSON & Payload Viewer">
                  <i data-lucide="code-2" class="w-3.5 h-3.5 text-slate-600"></i>
                  <span>Viewer</span>
                </button>
              </div>
              <span class="text-[11px] font-mono text-slate-600 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 select-none">${charCount.toLocaleString()} / 5,000 ตัวอักษร</span>
            </div>
          </div>

          <!-- Message Card / Bubble (Converts ¶¶ to readable newlines by default) -->
          <div id="action-text-preview-${idx}" class="p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-normal text-slate-900 leading-relaxed whitespace-pre-wrap font-sans select-all shadow-2xs">
            ${this.escapeHtml(textContent.replace(/¶¶/g, '\n\n').replace(/¶/g, '\n'))}
          </div>

          ${quickReplies.length > 0 ? `
            <div class="pt-1.5 space-y-1.5">
              <div class="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                <i data-lucide="list-plus" class="w-3.5 h-3.5 text-slate-500"></i>
                <span>ปุ่ม Quick Reply เสริม (${quickReplies.length} ตัวเลือก):</span>
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                ${quickReplies.map(qr => {
                  const label = qr.action?.label || qr.action?.text || qr.label || 'ตัวเลือก';
                  const type = qr.action?.type || qr.type || 'action';
                  const iconName = type === 'camera' ? 'camera' : (type === 'location' ? 'map-pin' : (type === 'cameraRoll' ? 'image' : 'send'));
                  return `
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-300 text-slate-800 text-xs font-semibold shadow-2xs hover:border-slate-400 transition-all cursor-default">
                      <i data-lucide="${iconName}" class="w-3.5 h-3.5 text-slate-500"></i>
                      <span>${this.escapeHtml(label)}</span>
                    </span>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    // 2. Clear Session (Redis) with Clean Monospace Key Chips
    if (act.actionType === 'clearRedis') {
      let keys = [];
      try {
        keys = JSON.parse(act.payload);
        if (!Array.isArray(keys)) keys = [act.payload];
      } catch (e) {
        keys = (act.payload || '').replace(/[\[\]"]/g, '').split(',').map(s => s.trim()).filter(Boolean);
      }

      return `
        <div class="bg-indigo-50/50 border border-indigo-200 p-4 rounded-xl text-xs space-y-2.5 shadow-2xs">
          <div class="font-bold text-indigo-950 flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2">
              <i data-lucide="database-zap" class="w-4 h-4 text-indigo-700"></i>
              <span>ล้างค่าตัวแปรในหน่วยความจำชั่วคราว (Clear Session Keys):</span>
            </div>
            <button type="button" class="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-700 hover:text-slate-900 border border-indigo-200 shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all"
              onclick="window.app.showPayloadModal('ClearRedis Payload Action ${act.actionID}', window.actionPipeline.currentActionList[${idx}]?.payload || '')">
              <i data-lucide="code-2" class="w-3.5 h-3.5 text-slate-500"></i>
              <span>JSON Viewer</span>
            </button>
          </div>
          <div class="flex items-center gap-2 flex-wrap pt-0.5">
            ${keys.map(k => `
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-950 font-mono text-xs font-semibold shadow-2xs">
                <i data-lucide="key" class="w-3 h-3 text-indigo-600"></i>
                <code>${this.escapeHtml(k)}</code>
              </span>
            `).join('')}
          </div>
        </div>
      `;
    }

    // 3. External API Call (Webhook)
    if (act.actionType === 'api-call' || act.actionType === 'calling') {
      let displayUrl = act.payload || '';
      let funcTitle = 'Calling Webhook API';
      let method = 'POST';
      try {
        const parsed = JSON.parse(act.payload);
        if (parsed.function_name) funcTitle = `Function: ${parsed.function_name}`;
        if (parsed.api_url) displayUrl = parsed.api_url;
        if (parsed.method) method = parsed.method.toUpperCase();
      } catch (e) {}

      return `
        <div class="bg-amber-50/60 border border-amber-200 p-4 rounded-xl text-xs space-y-2.5 shadow-2xs">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="font-bold text-amber-950 flex items-center gap-2">
              <i data-lucide="webhook" class="w-4 h-4 text-amber-800"></i>
              <span>${this.escapeHtml(funcTitle)}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-amber-200 text-amber-950 border border-amber-300">
                ${method}
              </span>
              <button type="button" class="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-700 hover:text-slate-900 border border-amber-300 shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all"
                onclick="window.app.showPayloadModal('Calling Webhook Payload Action ${act.actionID}', window.actionPipeline.currentActionList[${idx}]?.payload || '')">
                <i data-lucide="code-2" class="w-3.5 h-3.5 text-slate-500"></i>
                <span>JSON Viewer</span>
              </button>
            </div>
          </div>
          <div class="p-3 bg-white border border-amber-200 rounded-lg font-mono text-xs text-amber-950 break-all select-all flex items-center justify-between gap-2">
            <span>${this.escapeHtml(displayUrl)}</span>
            <button type="button" class="shrink-0 p-1 text-amber-800 hover:text-amber-950 cursor-pointer" onclick="window.actionPipeline.copyStepPayload(${idx})" title="คัดลอก URL" aria-label="คัดลอก URL">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      `;
    }

    // 4. LINE Flex Message & Carousel
    if (act.actionType === 'flexPayload' || act.actionType === 'carousel-chunked') {
      const flexPayloadStr = typeof act.flexPayload === 'object' ? JSON.stringify(act.flexPayload) : (act.flexPayload || '{}');
      const bytes = this.calculateByteLength(flexPayloadStr);
      const percent = Math.min(100, Math.round((bytes / this.LINE_FLEX_CEILING_BYTES) * 100));

      return `
        <div class="p-4 bg-cyan-50/60 border border-cyan-200 rounded-xl space-y-3 shadow-2xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="font-bold text-cyan-950 flex items-center gap-2 text-xs">
                <i data-lucide="layout-grid" class="w-4 h-4 text-cyan-700"></i>
                <span>การ์ดเมนู LINE Flex Message (${percent}% ของเพดาน 48KB)</span>
              </div>
              <div class="text-[11px] text-cyan-900 font-medium font-mono truncate max-w-md">
                ${this.escapeHtml(act.payload || 'Flex Message Card Payload')}
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" class="min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-cyan-950 border border-cyan-300 hover:bg-cyan-50 cursor-pointer transition-all shadow-2xs flex items-center gap-1.5"
                onclick="window.actionPipeline.showFlexPreviewModal('${encodeURIComponent(flexPayloadStr)}')">
                <i data-lucide="eye" class="w-3.5 h-3.5 text-cyan-700"></i>
                <span>ดูตัวอย่างการ์ด Flex</span>
              </button>
              <button type="button" class="min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50 cursor-pointer transition-all shadow-2xs flex items-center gap-1.5"
                onclick="window.app.showPayloadModal('Flex Message Payload Action ${act.actionID}', window.actionPipeline.currentActionList[${idx}]?.flexPayload || window.actionPipeline.currentActionList[${idx}]?.payload || '')">
                <i data-lucide="code-2" class="w-3.5 h-3.5 text-slate-500"></i>
                <span>JSON Viewer</span>
              </button>
            </div>
          </div>
          <div class="w-full bg-cyan-200/50 rounded-full h-2 overflow-hidden" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
            <div class="h-2 rounded-full ${percent > 100 ? 'bg-rose-600' : 'bg-cyan-700'}" style="width: ${Math.min(100, percent)}%"></div>
          </div>
        </div>
      `;
    }

    // Default Monospace Display
    return `
      <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono break-all select-all shadow-2xs">
        ${this.escapeHtml(act.payload || '')}
      </div>
    `;
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  copyText(text) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      if (window.app && window.app.showToast) {
        window.app.showToast('คัดลอกข้อความเรียบร้อย', 'success');
      }
    });
  }

  copyStepPayload(idx) {
    if (!this.currentActionList || !this.currentActionList[idx]) return;
    const p = this.currentActionList[idx].payload || '';
    this.copyText(p);
  }

  toggleFormatText(idx) {
    const el = document.getElementById(`action-text-preview-${idx}`);
    const label = document.getElementById(`label-toggle-format-${idx}`);
    if (!el || !this.currentActionList[idx]) return;

    const raw = this.currentActionList[idx].payload || '';
    if (!this.formatStates) this.formatStates = {};
    const isCurrentlyFormatted = this.formatStates[idx] !== false; // default true

    if (isCurrentlyFormatted) {
      el.textContent = raw;
      if (label) label.innerHTML = '<span class="hidden sm:inline">ดูแบบจัดรูปแบบ</span><span class="sm:hidden">จัดรูปแบบ</span>';
      this.formatStates[idx] = false;
    } else {
      el.textContent = raw.replace(/¶¶/g, '\n\n').replace(/¶/g, '\n').replace(/\\n/g, '\n');
      if (label) label.innerHTML = '<span class="hidden sm:inline">ดูรูปแบบ DB (¶¶)</span><span class="sm:hidden">รูปแบบ DB</span>';
      this.formatStates[idx] = true;
    }
  }

  copyCurrentActionSql() {
    const actionId = this.currentActionId;
    if (!actionId) return;

    let sql = `-- Traffy Fondue SQL Script: Table action-list for actionID: ${actionId}\n`;
    sql += `INSERT INTO action_list (actionID, [order], actionType, payload, quickReplyPayload)\nVALUES\n`;
    const inserts = (this.currentActionList || []).map(r => {
      const p = (r.payload || '').replace(/'/g, "''");
      const q = (r.quickReplyPayload || r.quickReply || '').replace(/'/g, "''");
      return `  (${actionId}, ${r.order}, '${r.actionType}', '${p}', ${q ? `'${q}'` : 'NULL'})`;
    });
    sql += (inserts.length ? inserts.join(',\n') : `  (${actionId}, 1, 'text', 'ข้อความตอบกลับ', NULL)`) + ';\n';

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(sql).then(() => {
        if (window.app && window.app.showToast) {
          window.app.showToast(`คัดลอก SQL Script ของชุดคำสั่ง ${actionId} เรียบร้อยแล้ว`, 'success');
        }
      });
    } else {
      alert(sql);
    }
  }

  async moveStep(index, direction) {
    const newIdx = index + direction;
    if (newIdx < 0 || newIdx >= this.currentActionList.length) return;

    const temp = this.currentActionList[index];
    this.currentActionList[index] = this.currentActionList[newIdx];
    this.currentActionList[newIdx] = temp;

    // Update order numbers
    this.currentActionList.forEach((act, i) => act.order = i + 1);

    if (window.apiClient) {
      await window.apiClient.saveAction(this.currentActionList[index]);
      await window.apiClient.saveAction(this.currentActionList[newIdx]);
    }

    this.renderPipeline(this.currentActionId, this.currentActionList, 'action-pipeline-container');
    if (window.app && window.app.showToast) {
      window.app.showToast('อัปเดตลำดับ Action สำเร็จ', 'success');
    }
  }

  async deleteStep(actionId) {
    if (!confirm(`ยืนยันการลบ Action ${actionId}?`)) return;
    this.currentActionList = this.currentActionList.filter(a => a.actionID !== actionId);

    // Sync updated list across App & Simulator so Autotest re-run reflects the fix immediately
    if (window.app && window.app.actionLists && this.currentActionId != null) {
      window.app.actionLists[this.currentActionId] = this.currentActionList;
    }
    if (window.lineSimulator && window.lineSimulator.actionLists && this.currentActionId != null) {
      window.lineSimulator.actionLists[this.currentActionId] = this.currentActionList;
    }
    if (this.fixContext && Number(this.fixContext.stepActionId) === Number(actionId)) {
      this.fixContext = { ...this.fixContext, resolved: true };
    }

    if (window.apiClient && typeof window.apiClient.deleteAction === 'function') {
      await window.apiClient.deleteAction(actionId);
    }
    this.renderPipeline(this.currentActionId, this.currentActionList, 'action-pipeline-container');
    if (window.app && window.app.showToast) {
      window.app.showToast('ลบ Action เรียบร้อย', 'info');
    }
  }

  showFlexPreviewModal(encodedJson) {
    const jsonStr = decodeURIComponent(encodedJson);
    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      alert('Invalid JSON in flexPayload: ' + e.message);
      return;
    }

    const modal = document.getElementById('flex-preview-modal');
    const container = document.getElementById('flex-modal-rendered-card');
    const jsonCode = document.getElementById('flex-modal-json-code');
    const byteBadge = document.getElementById('flex-modal-byte-count');

    const bytes = this.calculateByteLength(jsonStr);
    if (byteBadge) {
      byteBadge.textContent = `${bytes.toLocaleString()} bytes / 48,000 bytes`;
      byteBadge.className = `badge ${bytes > this.LINE_FLEX_CEILING_BYTES ? 'badge-danger' : 'badge-green'}`;
    }

    if (jsonCode) jsonCode.textContent = JSON.stringify(parsed, null, 2);

    if (container) {
      container.innerHTML = this.renderFlexHTML(parsed);
    }

    if (modal) modal.classList.add('active');
  }

  renderFlexHTML(flexObj) {
    if (!flexObj) return '<p class="text-xs text-slate-400">ไม่มีข้อมูล Flex</p>';
    if (flexObj.type === 'carousel') {
      const bubbles = flexObj.contents || [];
      return `
        <div class="flex-carousel-scroll">
          ${bubbles.map(b => this.renderSingleBubble(b)).join('')}
        </div>
      `;
    }
    return this.renderSingleBubble(flexObj);
  }

  renderSingleBubble(bubble) {
    const headerTitle = bubble.header?.contents?.[0]?.text || 'Flex Header';
    const bodyItems = bubble.body?.contents || [];
    const footerButtons = bubble.footer?.contents || [];

    return `
      <div class="flex-bubble-card" style="margin: 0 auto;">
        <div class="flex-hero-banner" style="background: ${bubble.header?.backgroundColor || '#10b981'};">
          ${this.escapeHtml(headerTitle)}
        </div>
        <div class="flex-body-content">
          ${bodyItems.map(item => {
            if (item.type === 'text') {
              return `<div style="font-size: ${item.size === 'sm' ? '12px' : '13px'}; color: ${item.color || '#334155'}; font-weight: ${item.weight === 'bold' ? '700' : '400'};">${this.escapeHtml(item.text || '')}</div>`;
            }
            if (item.type === 'separator') return '<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 4px 0;">';
            if (item.type === 'button') {
              return `<button class="btn btn-secondary btn-sm" style="width:100%;">${this.escapeHtml(item.action?.label || 'Action')}</button>`;
            }
            return '';
          }).join('')}
        </div>
        ${footerButtons.length > 0 ? `
          <div style="border-top: 1px solid #e2e8f0;">
            ${footerButtons.map(btn => `
              <div class="flex-btn-action highlight">
                ${this.escapeHtml(btn.action?.label || 'Submit')}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }
}

window.actionPipeline = new ActionPipelineManager();
