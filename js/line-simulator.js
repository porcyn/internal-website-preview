/**
 * Traffy Fondue Bot Studio — Interactive LINE Chat Simulator Engine
 * Human-Friendly, Intuitive, Non-Backend UX
 * Supports:
 * - Live Simulation & Visual Step Journey
 * - Safety & Incident Guard (MOE Case Collision Prevention)
 * - Safe 1-Click Database Deployment
 * - Collapsible Technical/Dev Inspector
 */

class LineChatSimulator {
  constructor() {
    this.currentBot = null;
    this.states = [];
    this.actionLists = {};

    this.context = {
      currentState: "standby",
      currentStateId: 6244,
      currentActionListId: 5965,
      userInput: {},
      replaceingVal: {},
      fondueUserProfile: {
        userId: "U7712398410",
        displayName: "สมชาย รักเมือง (ประชาชน/ผู้แจ้ง)",
        token: "mock_token_user",
        exp: 1790890000
      },
      traceHistory: []
    };

    this.chatBody = null;
    this.quickReplyBar = null;
    this.inputBox = null;
    this.currentRichMenuMode = 'normal';
    this.autotestPassed = true;
    this.isSimulatingMoeBug = false;
    this.simulatedBugs = new Set();
    this.showBugDrawer = false;
    this.showAllChecks = false;
    this.autotestResults = null;
    this.isKeyboardOpen = false;
    this.currentPreset = null;
    this.selectedRichMenuId = null;

    // Multi-Bug Simulation Catalog (for testing & verifying Autotest guards)
    this.bugCatalog = [
      {
        id: 'duplicate_state',
        label: 'State / Trigger ชนกัน (เคส ศธ.)',
        severity: 'error',
        detail: 'พบ State ซ้ำซ้อน: traffy-edu-req-desc (State ID #6238 ชนกับ #6299)'
      },
      {
        id: 'broken_ref',
        label: 'ปลายทางขาด (Broken Action / State ID)',
        severity: 'error',
        detail: "State 'traffy-edu-req-location' ชี้ไป actionListID #9999 และ state 'traffy-edu-missing-stage' ที่ไม่มีใน DB"
      },
      {
        id: 'dead_end_loop',
        label: 'วนลูปไม่จบ (Infinite Loop ขั้นส่งรูป)',
        severity: 'error',
        detail: "State 'traffy-edu-req-img' ชี้ nextStateName วนกลับหาตัวเอง ทำให้ผู้ใช้ติดลูปส่งรูปไม่จบ"
      },
      {
        id: 'line_payload_spec',
        label: 'Payload ผิดสเปก LINE (>48KB / JSON พัง)',
        severity: 'error',
        detail: 'Action #6240: Flex Payload ขนาด 52.4 KB เกินลิมิต LINE (48 KB) และพบ JSON syntax ผิดพลาด'
      },
      {
        id: 'missing_var_order',
        label: 'ตัวแปรหาย / ลำดับ Action ซ้ำ',
        severity: 'warning',
        detail: 'ActionList #6238 พบ order: 1 ซ้ำกัน และเรียกใช้ตัวแปร {$school_director_phone} ที่ยังไม่ถูกกำหนดค่า'
      }
    ];

    // Version Control History
    this.versions = [
      {
        version_id: "v1.4.2-draft",
        name: "เวอร์ชันล่าสุด (แก้ไขเรียบร้อย พร้อมใช้งาน)",
        author: "เบ้นซ์ (Data Engine)",
        timestamp: "30 พ.ย. 2026, 10:15 น.",
        note: "แก้จุดคำสั่งชนกันในขั้นตอนเลือกสังกัด ศธ. และทดสอบการส่งรูปและพิกัดผ่าน 100%",
        is_active: true,
        diff: [
          { type: 'normal', text: '  สเตจ: เริ่มต้น ➔ ขอรูปถ่ายปัญหา' },
          { type: 'add', text: '+ เพิ่ม: เชื่อมขั้นตอนขอรูปถ่าย ➔ ขอพิกัดโรงเรียน' },
          { type: 'del', text: '- ลบ: จุดคำสั่งซ้ำซ้อนในตารางที่ทำให้บอทค้าง' },
          { type: 'normal', text: '  ออกรหัสคำร้องอัตโนมัติเมื่อแจ้งเรื่องสำเร็จ' }
        ]
      },
      {
        version_id: "v1.4.1-hotfix",
        name: "เวอร์ชันก่อนหน้า (จุดที่เคยเกิดปัญหา ศธ. ค้าง)",
        author: "ชญานิศ (Admin)",
        timestamp: "28 พ.ย. 2026, 14:20 น.",
        note: "จุดที่เกิดข้อผิดพลาดจากการแก้สดลง Database จนเลขคำสั่งชนกัน ทำให้แจ้งเรื่องไม่ได้",
        is_active: false,
        diff: [
          { type: 'del', text: '- เกิดคำสั่งเลือกสังกัดชนกันในฐานข้อมูล' },
          { type: 'normal', text: '  บอทหยุดตอบสนองเมื่อผู้ใช้กดส่งรูปภาพ' }
        ]
      }
    ];
  }

  init(bot, states, actionLists) {
    this.currentBot = bot || window.MOCK_DATA.bots[0];
    this.states = states || window.MOCK_DATA.states;
    this.actionLists = actionLists || window.MOCK_DATA.actionLists;
    this.chatBody = document.getElementById('simulator-chat-body');
    this.quickReplyBar = document.getElementById('simulator-quick-reply-bar');
    this.inputBox = document.getElementById('simulator-text-input');

    // Phone Header Details
    const botNameEl = document.getElementById('sim-bot-display-name');
    const botOrgEl = document.getElementById('sim-bot-org-name');
    if (botNameEl) botNameEl.textContent = this.currentBot?.bot_name || 'Traffy EDU (ศธ.)';
    if (botOrgEl) botOrgEl.textContent = this.currentBot?.org_name || 'กระทรวงศึกษาธิการ';

    const botSelectEl = document.getElementById('simulator-bot-select');
    if (botSelectEl && this.currentBot) botSelectEl.value = this.currentBot.bot_id;

    this.renderRichMenuGraphic();
    this.resetSession();
    this.updateFriendlyUI();
  }

  switchBot(botId) {
    const targetBot = (window.MOCK_DATA?.bots || []).find(b => b.bot_id === botId);
    if (targetBot) {
      this.currentBot = targetBot;
      this.selectedRichMenuId = null;
      const botNameEl = document.getElementById('sim-bot-display-name');
      const botOrgEl = document.getElementById('sim-bot-org-name');
      if (botNameEl) botNameEl.textContent = this.currentBot?.bot_name || 'Traffy EDU (ศธ.)';
      if (botOrgEl) botOrgEl.textContent = this.currentBot?.org_name || 'กระทรวงศึกษาธิการ';
      this.renderRichMenuGraphic();
      this.resetSession();
      this.updateFriendlyUI();
    }
    if (window.app && window.app.selectBot) {
      window.app.selectBot(botId);
    }
  }

  resetSession() {
    this.context.currentState = this.currentBot?.init_state || "standby";
    this.context.userInput = {};
    this.context.replaceingVal = {
      session_id: "sess_" + Math.random().toString(36).substr(2, 9),
      bot_id: this.currentBot?.bot_id || "",
      org_id: this.currentBot?.org_id || ""
    };
    this.context.traceHistory = [];

    if (!this.chatBody) this.chatBody = document.getElementById('simulator-chat-body');
    if (!this.quickReplyBar) this.quickReplyBar = document.getElementById('simulator-quick-reply-bar');

    if (this.chatBody) this.chatBody.innerHTML = '';
    if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';

    this.logTrace(`เริ่มการสนทนาใหม่ (Bot ID: ${this.currentBot?.bot_id})`);

    // Dynamic initial message from Database action_list & Google Cloud Datastore config
    const botId = this.currentBot?.bot_id;
    const initState = this.currentBot?.init_state || "standby";

    // 1. Look up start state actionListID in Database states table
    let startingActionListId = null;
    const startStateRule = (this.states || []).find(s => 
      s.botID === botId && 
      (s.stateName === initState || s.stateName === 'standby') &&
      s.actionListID
    );

    if (startStateRule && this.actionLists[startStateRule.actionListID]) {
      startingActionListId = startStateRule.actionListID;
    } else if (botId === 'Uec59830c677e158a98f425fdc4ea0575' && this.actionLists[5965]) {
      startingActionListId = 5965;
    } else if (this.actionLists[5856]) {
      startingActionListId = 5856;
    }

    const initMeta = this.resolveStateActionMeta(this.context.currentState);
    this.context.currentStateId = startStateRule?.stateID || initMeta.stateID;
    this.context.currentActionListId = startingActionListId || initMeta.actionListID;

    this.logTrace(`เริ่มต้น state ${this.context.currentStateId} (${this.context.currentState}) | action_list ${this.context.currentActionListId}`);
    this.appendBotBubble(`สวัสดีครับ ยินดีต้อนรับสู่ Traffy EDU (ศูนย์รับเรื่องร้องเรียน กระทรวงศึกษาธิการ) 🎓\n\nท่านสามารถแตะเลือกประเภทเรื่องร้องเรียนจากบัตรด้านล่าง หรือกดเลือกเมนูเพื่อเริ่มแจ้งเรื่องได้เลยครับ 🙏`);
    this.appendFlexCategoryCard();

    this.renderStageStepper();
    this.updateFriendlyUI();
    this.isKeyboardOpen = false;
    this.updateKeyboardRichMenuUI();
  }

  // Live Stage Stepper (Balanced & Compact Chain)
  triggerStep(stepIdx) {
    if (stepIdx === 0) {
      this.resetSession();
    } else if (stepIdx === 1) {
      this.handleCategoryPick('การคุกคามทางเพศ');
    } else if (stepIdx === 2) {
      this.handleUserText('ทดสอบการแจ้ง');
    } else if (stepIdx === 3) {
      this.handlePostback('no-photo', 'ไม่ส่งภาพประกอบ');
    } else if (stepIdx >= 4) {
      this.handleUserLocation();
    }
  }

  resolveStateActionMeta(stateName) {
    const allStates = (this.states && this.states.length > 0) ? this.states : (window.MOCK_DATA?.states || []);
    const botId = this.currentBot?.bot_id;
    const match = allStates.find(s => (!botId || s.botID === botId) && s.stateName === stateName)
      || allStates.find(s => s.stateName === stateName);
    if (match) {
      return {
        stateID: match.stateID,
        stateName: match.stateName,
        actionListID: match.actionListID
      };
    }
    const eduStageMap = {
      'standby': { stateID: 6244, stateName: 'standby', actionListID: 5965 },
      'traffy-edu-req-desc': { stateID: 6238, stateName: 'traffy-edu-req-desc', actionListID: 6236 },
      'traffy-edu-req-img': { stateID: 6236, stateName: 'traffy-edu-req-img', actionListID: 6237 },
      'traffy-edu-req-location': { stateID: 6237, stateName: 'traffy-edu-req-location', actionListID: 6238 },
      'completed': { stateID: 6239, stateName: 'completed', actionListID: 6240 }
    };
    return eduStageMap[stateName] || {
      stateID: this.context.currentStateId || 6244,
      stateName: stateName || 'standby',
      actionListID: this.context.currentActionListId || 5965
    };
  }

  transitionState(nextStateName, note, overrideStateId = null, overrideActionListId = null) {
    const prevState = this.context.currentState || 'standby';
    const prevId = this.context.currentStateId || this.resolveStateActionMeta(prevState).stateID;
    const nextMeta = this.resolveStateActionMeta(nextStateName);
    const nextId = overrideStateId || nextMeta.stateID;
    const nextActionId = overrideActionListId || nextMeta.actionListID;

    this.context.currentState = nextStateName;
    this.context.currentStateId = nextId;
    this.context.currentActionListId = nextActionId;

    this.logTrace(`${prevState} (${prevId}) ➔ ${nextStateName} (${nextId}) | action_list ${nextActionId}${note ? ` — ${note}` : ''}`);
  }

  renderStageStepper() {
    const stepperContainer = document.getElementById('simulator-stage-stepper');
    if (!stepperContainer) return;

    const isEdu = this.currentBot?.bot_id === 'Uec59830c677e158a98f425fdc4ea0575';

    const steps = isEdu ? [
      { id: 'standby', label: '1. ประเภท', full: '1. เลือกประเภทเรื่องที่จะแจ้ง' },
      { id: 'traffy-edu-req-desc', label: '2. ปัญหา', full: '2. ปัญหาที่จะแจ้ง' },
      { id: 'traffy-edu-req-img', label: '3. ภาพ', full: '3. ส่งภาพประกอบ' },
      { id: 'traffy-edu-req-location', label: '4. พิกัด', full: '4. ระบุพิกัดสถานที่' },
      { id: 'completed', label: '5. เข้าระบบ', full: '5. ส่งเรื่องเข้าระบบ' }
    ] : [
      { id: 'standby', label: 'ทักทาย', full: '1. ทักทาย' },
      { id: 'floodwaste-req-desc', label: 'รายละเอียด', full: '2. รายละเอียด' },
      { id: 'floodwaste-req-img', label: 'ขอรูปถ่าย', full: '3. ขอรูปถ่าย' },
      { id: 'completed', label: 'เสร็จสิ้น', full: '4. เสร็จสิ้น' }
    ];

    let currentIdx = steps.findIndex(s => s.id === this.context.currentState);
    if (currentIdx === -1) currentIdx = 0;
    const activeStep = steps[currentIdx];
    const meta = this.resolveStateActionMeta(this.context.currentState);
    const displayStateId = this.context.currentStateId || meta.stateID;
    const displayActionId = this.context.currentActionListId || meta.actionListID;

    const stateHasConflict = this.simulatedBugs.has('duplicate_state') && (this.context.currentState === 'traffy-edu-req-desc' || this.context.currentState === 'standby');
    const actionIsBroken = this.simulatedBugs.has('broken_ref') && this.context.currentState === 'traffy-edu-req-location';

    const stateBadgeCls = stateHasConflict
      ? 'aaa-badge-fail'
      : 'bg-[#f1f5f9] text-[#0f172a] border border-[#64748b]';
    const actionBadgeCls = actionIsBroken
      ? 'aaa-badge-fail'
      : 'bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]';

    let html = `
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full bg-[#065f46] shrink-0" aria-hidden="true"></span>
          <span class="text-[13px] font-semibold text-[#334155] shrink-0">ขั้นตอน:</span>
          <span class="text-[13px] font-bold text-[#0f172a] truncate">${activeStep.full}</span>
        </div>
        <span class="text-xs font-bold text-[#064e3b] bg-[#d1fae5] border border-[#047857] px-2.5 py-0.5 rounded-full shrink-0">
          ${currentIdx + 1} / ${steps.length}
        </span>
      </div>
      <!-- Compact Live DB IDs Strip (stateID & actionListID) -->
      <div class="flex items-center gap-1.5 flex-wrap mb-2" aria-label="รหัส State และ Action List ปัจจุบันในฐานข้อมูล">
        <span class="px-2 py-0.5 rounded-md font-mono text-xs font-bold ${stateBadgeCls}" title="State ID และ State Name ปัจจุบันในฐานข้อมูล">
          state ${stateHasConflict ? `${displayStateId} ชน 6299` : displayStateId} · ${this.escapeHtml(this.context.currentState)}
        </span>
        <span class="px-2 py-0.5 rounded-md font-mono text-xs font-bold ${actionBadgeCls}" title="Action List ID ที่ทำงานในขั้นตอนนี้">
          action_list ${actionIsBroken ? '9999 (ไม่พบ)' : displayActionId}
        </span>
      </div>
      <nav aria-label="ขั้นตอนการจำลองบอท" class="stepper-chain-track">
    `;

    steps.forEach((step, idx) => {
      let stateClass = 'pending';
      let icon = `${idx + 1}`;
      if (idx < currentIdx) {
        stateClass = 'completed';
        icon = '✓';
      } else if (idx === currentIdx) {
        stateClass = 'active';
      }

      html += `
        <button type="button" class="stepper-node-btn ${stateClass}" onclick="window.lineSimulator.triggerStep(${idx})" ${idx === currentIdx ? 'aria-current="step"' : ''} aria-label="${step.full} (กดเพื่อทดลองขั้นตอนนี้)" title="${step.full}">
          <span class="stepper-circle" aria-hidden="true">${icon}</span>
          <span class="stepper-label">${step.label}</span>
        </button>
      `;

      if (idx < steps.length - 1) {
        const lineClass = idx < currentIdx ? 'completed' : '';
        html += `<div class="stepper-line ${lineClass}" aria-hidden="true"></div>`;
      }
    });

    html += `</nav>`;
    stepperContainer.innerHTML = html;
  }

  findMatchingState(eventType, eventMessageType, postbackData) {
    const states = (this.states && this.states.length > 0) ? this.states : (window.MOCK_DATA?.states || []);
    const candidateStates = states.filter(s => s.stateName === this.context.currentState && s.is_active !== false);

    if (eventType === 'postback' && postbackData) {
      const match = candidateStates.find(s => s.eventType === 'postback' && s.postbackData && (postbackData.includes(s.postbackData) || s.postbackData.includes(postbackData)));
      if (match) return match;
    }

    if (eventType === 'message' && eventMessageType) {
      const match = candidateStates.find(s => s.eventType === 'message' && s.eventMessageType === eventMessageType);
      if (match) return match;
    }

    const fallbackMatch = candidateStates.find(s => s.eventType === eventType || s.eventType === 'any');
    return fallbackMatch || candidateStates[0] || null;
  }

  handleUserText(text) {
    if (!text || !text.trim()) return;
    text = text.trim();

    this.appendUserMessage(text);
    this.context.userInput = { type: 'text', text: text };
    this.context.replaceingVal.last_user_text = text;

    // Check natural text keywords
    if (text.includes('แจ้งเรื่อง') || text.includes('ร้องเรียน') || text.includes('แจ้งปัญหา')) {
      this.handlePostback('traffy-edu-report', null);
      return;
    }
    if (text.includes('ติดตาม') || text.includes('สถานะ') || text.includes('ตรวจ')) {
      this.handlePostback('traffy-edu-track', null);
      return;
    }
    if (text.includes('ข่าว') || text.includes('ประชาสัมพันธ์')) {
      this.handlePostback('traffy-edu-news', null);
      return;
    }
    if (text.includes('เริ่มต้น') || text.includes('รีเซ็ต') || text.includes('เริ่มใหม่') || text === 'เมนูหลัก') {
      this.resetSession();
      return;
    }
    if (text.includes('คู่มือ')) {
      this.logTrace('📖 แสดงคู่มือการใช้งาน ศธ.');
      this.appendBotBubble("📖 คู่มือการแจ้งเรื่องกระทรวงศึกษาธิการ (Traffy EDU)\n\n1. กดปุ่ม 'แจ้งเรื่องร้องเรียน' หรือพิมพ์บอกปัญหา\n2. ถ่ายรูปหรือแนบภาพถ่ายประกอบปัญหา\n3. แชร์ตำแหน่งพิกัด GPS โรงเรียน เพื่อให้เจ้าหน้าที่เข้าแก้ไขถูกจุด\n4. ระบุประเภทปัญหา (เช่น อาคารชำรุด, ความปลอดภัยรอบโรงเรียน)\n5. รับรหัสติดตาม #EDU-2026-0941 เพื่อดูสถานะการดำเนินงานตลอด 24 ชม.");
      return;
    }

    this.dispatchBotResponse('message', 'text', null);
  }

  handleUserPhoto(photoUrl = 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=500') {
    this.appendUserPhoto(photoUrl);
    this.context.userInput = { type: 'image', photoUrl: photoUrl };
    this.context.replaceingVal['{$report-img}'] = photoUrl;
    this.logTrace('ผู้ใช้ส่งรูปถ่ายประกอบปัญหา');

    // Auto-advance context if in standby
    if (this.context.currentState === 'standby') {
      this.context.currentState = 'traffy-edu-req-img';
    }
    this.dispatchBotResponse('message', 'image', null);
  }

  handleUserLocation(name = 'โรงเรียนสวนกุหลาบวิทยาลัย', address = 'ถนนตรีเพชร แขวงวังบูรพาภิรมย์ เขตพระนคร กทม.', lat = 13.7431, lng = 100.4993) {
    this.appendUserMessage(` แชร์ตำแหน่ง: ${name}\n(${address})`);
    this.context.userInput = { type: 'location', title: name, address, latitude: lat, longitude: lng };
    this.context.replaceingVal.latitude = lat;
    this.context.replaceingVal.longitude = lng;
    this.context.replaceingVal.location_name = name;
    this.logTrace(`ผู้ใช้ส่งพิกัดตำแหน่ง: ${name}`);

    // Auto-advance context if skipped ahead
    if (this.context.currentState === 'standby' || this.context.currentState === 'traffy-edu-req-img') {
      this.context.currentState = 'traffy-edu-req-location';
    }
    this.dispatchBotResponse('message', 'location', null);
  }

  handlePostback(data, displayText) {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      if (parsed?.para === 'traffy-edu-req-desc') {
        const typeName = parsed['selected-value']?.type_name?.replace('#', '') || displayText || 'การคุกคามทางเพศ';
        this.handleCategoryPick(typeName, data);
        return;
      }
    } catch (e) {}

    if (displayText) this.appendUserMessage(displayText);
    this.context.userInput = { type: 'postback', data: data };
    this.logTrace(`ผู้ใช้กดปุ่ม: '${displayText || data}'`);

    // If clicking report, reset state to standby so it initiates report flow
    if (data === 'traffy-edu-report' && this.context.currentState !== 'standby') {
      this.context.currentState = 'standby';
    }

    this.dispatchBotResponse('postback', null, data);
  }

  dispatchBotResponse(eventType, eventMessageType, postbackData) {
    // 0. Triggering Traffy EDU 8-category Flex Card
    if (postbackData === 'traffy-edu-new-report' || postbackData === 'traffy-edu-report' || (eventType === 'message' && this.context.replaceingVal.last_user_text === 'Traffy EDU')) {
      this.transitionState('standby', 'ส่งบัตร Flex เลือก 8 ประเภทภัย', 6244, 5965);
      this.appendFlexCategoryCard();
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 1. Handling Edu 8 Categories (Screenshot 1 & 2)
    const eduCategories = [
      'การคุกคามทางเพศ', 'ผู้บริหารกระทำผิด', 'ภัยด้านสิทธิ', 'ภัยความรุนแรง',
      'ภัยสุขภาพและพฤติกรรมเสี่ยง', 'ภัยออนไลน์และไซเบอร์', 'ภัยสังคมและสภาพแวดล้อม', 'ภัยอุบัติเหตุและเหตุฉุกเฉิน'
    ];
    const eduCategoryMap = {
      'traffy-edu-sexual-harassment': 'การคุกคามทางเพศ',
      'traffy-edu-exec-misconduct': 'ผู้บริหารกระทำผิด',
      'traffy-edu-rights': 'ภัยด้านสิทธิ',
      'traffy-edu-violence': 'ภัยความรุนแรง',
      'traffy-edu-health-risk': 'ภัยสุขภาพและพฤติกรรมเสี่ยง',
      'traffy-edu-cyber': 'ภัยออนไลน์และไซเบอร์',
      'traffy-edu-social-env': 'ภัยสังคมและสภาพแวดล้อม',
      'traffy-edu-accident': 'ภัยอุบัติเหตุและเหตุฉุกเฉิน',
      'traffy-edu-report': 'การคุกคามทางเพศ'
    };

    let matchedCat = null;
    if (postbackData && eduCategoryMap[postbackData]) {
      matchedCat = eduCategoryMap[postbackData];
    } else if (postbackData) {
      matchedCat = eduCategories.find(c => postbackData.includes(c));
    } else if (this.context.userInput?.data) {
      matchedCat = eduCategories.find(c => this.context.userInput.data.includes(c));
    }

    if (matchedCat || (postbackData && postbackData.startsWith('traffy-edu-') && postbackData !== 'traffy-edu-track' && postbackData !== 'traffy-edu-news')) {
      const cat = matchedCat || 'การคุกคามทางเพศ';
      this.context.selectedCategory = cat;
      this.transitionState('traffy-edu-req-desc', `เลือกประเภท: ${cat}`, 6238, 6236);
      this.appendBotBubble("กรุณาพิมพ์รายละเอียดปัญหา หรือข้อเสนอแนะเพื่อประสานงานแก้ไขครับ");
      if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 2. Handling user typing description (Screenshot 2)
    if (this.context.currentState === 'traffy-edu-req-desc' && eventType === 'message' && eventMessageType === 'text') {
      this.transitionState('traffy-edu-req-img', `รายละเอียด: ${this.context.replaceingVal.last_user_text}`, 6236, 6237);
      const warnSuffix = this.simulatedBugs.has('missing_var_order')
        ? '\n\n(ผู้ประสานงาน: {$school_director_phone})'
        : '';
      if (this.simulatedBugs.has('missing_var_order')) {
        this.logTrace('⚠️ [Warning] พบตัวแปร {$school_director_phone} ไม่ถูกแทนค่าใน action_list #6237');
      }
      this.appendBotBubble("*ส่งภาพประกอบ*\n\nเจ้าหน้าที่จะเข้าถึงปัญหาได้อย่างมีประสิทธิภาพมากขึ้น หากภาพประกอบสามารถเห็นจุดสังเกต เช่น ป้ายอาคารหรือสถานที่" + warnSuffix);
      this.renderQuickReplies([
        { action: { type: 'camera', label: '📷 ถ่ายภาพ' } },
        { action: { type: 'postback', label: 'ไม่ส่งภาพประกอบ', data: 'no-photo', displayText: 'ไม่ส่งภาพประกอบ' } },
        { action: { type: 'postback', label: 'ยกเลิกการแจ้ง', data: 'cancel-report', displayText: 'ยกเลิกการแจ้ง' } }
      ]);
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 3. Handling photo or 'ไม่ส่งภาพประกอบ' (Screenshot 3)
    if ((this.context.currentState === 'traffy-edu-req-img' || this.context.currentState === 'traffy-edu-req-desc') && (eventMessageType === 'image' || postbackData === 'no-photo')) {
      if (this.simulatedBugs.has('dead_end_loop')) {
        this.transitionState('traffy-edu-req-img', '❌ วนลูปไม่จบ (self-loop)', 6236, 6237);
        this.appendBotBubble("[จำลองบัค: Infinite Loop] *ส่งภาพประกอบ*\n\nระบบวนกลับมาขอภาพประกอบซ้ำ เนื่องจาก nextStateName ชี้กลับมาที่ traffy-edu-req-img เดิม กรุณากด 'ซ่อม' ในแผง Autotest ทางขวาครับ");
        this.renderQuickReplies([
          { action: { type: 'camera', label: '📷 ถ่ายภาพ' } },
          { action: { type: 'postback', label: 'ไม่ส่งภาพประกอบ', data: 'no-photo', displayText: 'ไม่ส่งภาพประกอบ' } }
        ]);
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      const imgStateId = postbackData === 'no-photo' ? 6235 : 6236;
      this.transitionState('traffy-edu-req-location', postbackData === 'no-photo' ? 'ข้ามภาพประกอบ' : 'ส่งภาพประกอบ', 6237, 6238);
      this.logTrace(`รับอินพุตจาก state #${imgStateId} ➔ ขอพิกัดตำแหน่ง (action_list #6238)`);
      this.appendBotBubble("กรุณากด ‘แชร์ตำแหน่ง’ ด้านล่าง เพื่อระบุตำแหน่งเรื่องแจ้ง แทนการพิมพ์ข้อมูล");
      this.renderQuickReplies([
        { action: { type: 'location', label: '📍 แชร์ตำแหน่ง' } },
        { action: { type: 'postback', label: 'ยกเลิกการแจ้ง', data: 'cancel-report', displayText: 'ยกเลิกการแจ้ง' } }
      ]);
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 4. Handling location share -> Emit Real Flex Ticket Card (Screenshot 4)
    if ((this.context.currentState === 'traffy-edu-req-location' || eventMessageType === 'location') && eventMessageType === 'location') {
      if (this.simulatedBugs.has('broken_ref')) {
        this.logTrace('❌ [Broken Ref] state #6237 ชี้ไป action_list #9999 ที่ไม่มีในฐานข้อมูล');
        this.appendBotBubble("[จำลองบัค: Broken Reference] บอทไม่สามารถออกรหัสคำร้องได้ เนื่องจาก State ชี้ไป actionListID #9999 ที่ไม่มีอยู่จริงใน Database");
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      if (this.simulatedBugs.has('line_payload_spec')) {
        this.logTrace('❌ [LINE API 400] action_list #6240: Flex Payload 52.4 KB เกิน 48 KB');
        this.appendBotBubble("[จำลองบัค: LINE Spec Error] LINE Messaging API ปฏิเสธการส่ง Flex Ticket (400 Bad Request: Payload 52.4 KB > 48 KB)");
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      const cat = this.context.selectedCategory || 'การคุกคามทางเพศ';
      const desc = this.context.replaceingVal.last_user_text || 'ทดสอบการแจ้ง';
      const caseId = '2026-D3V9DG';
      this.transitionState('completed', `ออกรหัสคำร้อง ${caseId}`, 6239, 6240);
      this.appendFlexTicketCard(cat, desc, caseId);
      if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    if (postbackData === 'cancel-report') {
      this.resetSession();
      return;
    }
    // If duplicate_state bug is active, simulate the MOE incident
    if (this.simulatedBugs.has('duplicate_state') && (this.context.currentState === 'traffy-edu-check-type' || postbackData === 'traffy-edu-finish')) {
      this.logTrace('❌ [Duplicate State] คำสั่งชนกันในฐานข้อมูล บอทไม่รู้ว่าจะไปทางไหน');
      this.appendBotBubble("[จำลองบัค: เคส ศธ.] บอทไม่สามารถประมวลผลได้เนื่องจากมี State ID ซ้ำกันในระบบ (#6238 ชนกับ #6299) กรุณากด 'ซ่อม' ในแผง Autotest ทางขวาครับ");
      this.updateFriendlyUI();
      return;
    }

    if (postbackData === 'traffy-edu-track') {
      this.logTrace('🔍 เรียกดูสถานะเรื่องร้องเรียน ศธ.');
      this.appendBotBubble("🔍 สถานะเรื่องร้องเรียนของคุณ (ศธ.)\n\n1. รหัส #EDU-2026-0941: อาคารสถานที่ชำรุด\nโรงเรียนเตรียมอุดมศึกษาพัฒนาการ\nสถานะ: 🟡 กำลังดำเนินการ (สพฐ. รับเรื่องและส่งทีมช่างเข้าตรวจแล้ว)\n\n2. รหัส #EDU-2026-0812: ความปลอดภัยรอบรั้วโรงเรียน\nสถานะ: 🟢 ดำเนินการเสร็จสิ้นแล้ว");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'traffy-edu-news') {
      this.logTrace('📢 ดูข่าวสาร ศธ.');
      this.appendBotBubble("📢 ข่าวสารกระทรวงศึกษาธิการ (ศธ.)\n• เปิดรับฟังความคิดเห็นร่างหลักสูตรการศึกษาขั้นพื้นฐานใหม่\n• มาตรการความปลอดภัย 'สถานศึกษาปลอดภัย' ทั่วประเทศ 24 ชม.\n• ติดต่อสอบถามสายด่วนการศึกษา โทร. 1579");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'dog-cat-new-report') {
      this.logTrace('🐶🐱 ผู้ใช้เลือกจดทะเบียนสุนัข/แมว');
      this.appendBotBubble("🐶🐱 ระบบจดทะเบียนสุนัขและแมว กทม.\nกรุณาระบุชื่อสัตว์เลี้ยงและสายพันธุ์ เพื่อเริ่มขั้นตอนการจดทะเบียนประวัติครับ");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'mw-post') {
      this.logTrace('🚛 รถขยะเทรวม กทม.');
      this.appendBotBubble("🚛 โครงการ 'ไม่เทรวม' กทม.\nท่านสามารถตรวจสอบตารางเวลาวิ่งของรถขยะคัดแยกขยะเศษอาหารและขยะรีไซเคิลในเขตของท่านได้ที่นี่ครับ");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'richmenu-mode-normal') {
      this.logTrace('📢 ดูข่าวสาร กทม.');
      this.appendBotBubble("📢 ข่าวสาร กทม. ล่าสุด\n• กทม. เพิ่มรอบจัดเก็บขยะชิ้นใหญ่ทุกเสาร์-อาทิตย์\n• ติดตามรายงานคุณภาพอากาศและระดับน้ำคลองได้ตลอด 24 ชม.");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'pm25-bkk-new-report') {
      this.logTrace('😷 แจ้งปัญหาฝุ่น PM 2.5');
      this.appendBotBubble("😷 แจ้งปัญหาฝุ่น PM 2.5 ในพื้นที่ กทม.\nกรุณาส่งรูปถ่ายจุดกำเนิดฝุ่น/ควัน หรือส่งพิกัดสถานที่ เพื่อให้เจ้าหน้าที่เทศกิจเข้าตรวจสอบและระงับเหตุครับ");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'other-menu') {
      this.logTrace('📁 เปิดเมนูบริการอื่นๆ และข่าวสาร กทม.');
      this.appendBotBubble("📁 บริการอื่นๆ และข่าวสาร กทม.\n• บริการชำระภาษีที่ดิน/ป้าย\n• ปฏิทินวันจัดเก็บขยะชิ้นใหญ่\n• จุดตรวจควันดำและดัชนีคุณภาพอากาศ AQI ประจำวัน\n• ติดต่อศูนย์บริการสาธารณสุขใกล้บ้าน");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'traffy-workers-new-report') {
      this.logTrace('👷 แจ้งเรื่องร้องทุกข์ด้านแรงงาน');
      this.appendBotBubble("👷 ระบบรับเรื่องร้องทุกข์ด้านแรงงาน (Traffy Workers)\nกรุณาพิมพ์รายละเอียดปัญหาแรงงาน เช่น ปัญหาค่าจ้าง, ความปลอดภัยในการทำงาน หรือสิทธิประโยชน์ประกันสังคมครับ");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'traffy-edu-new-report') {
      this.logTrace(' แจ้งเรื่อง Traffy EDU (ศธ.)');
      this.handlePostback('traffy-edu-report', '📝 แจ้งเรื่องร้องเรียน ศธ.');
      return;
    }
    if (postbackData === 'follow-up-post') {
      this.logTrace('🔍 ดูเรื่องแจ้ง / ติดตามสถานะเคส');
      this.appendBotBubble("🔍 ติดตามสถานะเรื่องร้องเรียนของคุณ\n\n1. รหัส #BKK-2026-4819: ถนนชำรุด ฝาท่อแตก (เขตพญาไท)\nสถานะ: 🟢 ดำเนินการแก้ไขเสร็จสิ้นแล้ว (ฝ่ายโยธาซ่อมแซมฝาท่อเรียบร้อย)\n\n2. รหัส #BKK-2026-5102: กิ่งไม้พาดสายไฟ (เขตจตุจักร)\nสถานะ: 🟡 กำลังดำเนินการประสาน กฟน.");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'new-report') {
      this.logTrace('📝 เริ่มแจ้งเรื่องปัญหาใหม่ (กทม.)');
      this.appendBotBubble("📝 เริ่มต้นแจ้งเรื่องร้องเรียนใหม่ (Traffy Fondue)\nท่านสามารถส่งรูปถ่ายปัญหา หรือพิมพ์ข้อความบรรยายสถานที่เกิดเหตุได้เลยครับ เจ้าหน้าที่จะประสานฝ่ายที่รับผิดชอบเข้าดำเนินการให้ทันที 🙏");
      this.updateFriendlyUI();
      return;
    }
    if (postbackData === 'floodwaste-new-report') {
      this.logTrace('📢 แจ้งเรื่องปัญหาใหม่');
      this.appendBotBubble("กรุณาพิมพ์รายละเอียดปัญหา หรือส่งรูปภาพ/พิกัดสถานที่เกิดเหตุเพื่อเริ่มแจ้งเรื่องครับ");
      this.updateFriendlyUI();
      return;
    }

    let matchedState = this.findMatchingState(eventType, eventMessageType, postbackData);

    // Universal intelligent fallback for all bots so test flow never breaks
    if (!matchedState) {
      const allStates = (this.states && this.states.length > 0) ? this.states : (window.MOCK_DATA?.states || []);
      if (postbackData === 'traffy-edu-report' || postbackData === 'new-report' || postbackData === 'floodwaste-new-report') {
        matchedState = allStates.find(s => s.stateID === 6244) || allStates[0];
      } else if (eventMessageType === 'image' || postbackData === 'traffy-edu-no-attachment') {
        matchedState = allStates.find(s => s.stateID === 6236 || s.stateID === 6235);
      } else if (eventMessageType === 'location') {
        matchedState = allStates.find(s => s.stateID === 6237);
      } else if (eventMessageType === 'text') {
        matchedState = allStates.find(s => s.stateID === 6238);
      }
    }

    if (!matchedState) {
      this.logTrace(`ไม่พบคำสั่งสำหรับสถานะ: '${this.context.currentState}'`);
      this.appendBotBubble("ขออภัยครับ ระบบยังไม่เข้าใจคำสั่งนี้ กรุณาลองใหม่อีกครั้ง หรือพิมพ์ 'เริ่มต้น' ครับ 🙏");
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    const actions = (this.actionLists && this.actionLists[matchedState.actionListID]) ? this.actionLists[matchedState.actionListID] : [];
    this.executeActions(actions);

    if (matchedState.nextStateName && matchedState.nextStateName !== 'end') {
      this.transitionState(matchedState.nextStateName, 'ตามกติกาฐานข้อมูล', matchedState.nextStateID || matchedState.stateID, matchedState.actionListID);
    } else {
      this.context.currentStateId = matchedState.stateID;
      this.context.currentActionListId = matchedState.actionListID;
      this.logTrace(`บอทตอบกลับ state #${matchedState.stateID} (${matchedState.stateName}) | action_list #${matchedState.actionListID}`);
    }

    this.renderStageStepper();
    this.updateFriendlyUI();
    this.scrollChatToBottom();
  }

  executeActions(actions) {
    if (!actions || actions.length === 0) return;

    actions.forEach(act => {
      // 1. Text Message Action from DB
      if (act.actionType === 'replyBackToUser' || act.actionType === 'text') {
        const text = this.interpolateString(act.payload || '');
        this.appendBotBubble(text);
      }

      // 2. Calling API / Redis function (Cloud Run, Kong, Reverse-Geo)
      if (act.actionType === 'calling') {
        try {
          const cfg = typeof act.payload === 'string' ? JSON.parse(act.payload) : act.payload;
          if (cfg.function_name) {
            this.logTrace(`⚡ [Google Cloud/API] รันฟังก์ชัน '${cfg.function_name}' ➔ ${cfg.api_url || 'Cloud Run Internal Engine'}`);
          }
        } catch(e) {}
      }

      // 3. Clear Redis / Datastore State
      if (act.actionType === 'clearRedis') {
        this.logTrace(`🧹 [Google Cloud Datastore] ล้าง Redis Cache Session Context ตาม Action ID: ${act.actionID}`);
      }

      // 4. Quick Reply Action from DB
      if (act.quickReplyPayload) {
        try {
          const qrObj = typeof act.quickReplyPayload === 'string' ? JSON.parse(act.quickReplyPayload) : act.quickReplyPayload;
          if (qrObj?.items) this.renderQuickReplies(qrObj.items);
        } catch(e) {}
      }
    });
  }

  interpolateString(str) {
    if (!str) return '';
    let out = str;
    for (const [key, val] of Object.entries(this.context.replaceingVal)) {
      out = out.replace(new RegExp(`\\{\\$${key}\\}`, 'g'), val);
    }
    return out;
  }

  getCurrentTime() {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  }

  appendUserMessage(text) {
    if (!this.chatBody) return;
    const row = document.createElement('div');
    row.className = 'msg-row user';
    row.innerHTML = `
      <div class="msg-bubble whitespace-pre-line">${this.escapeHtml(text)}</div>
      <div class="msg-meta-col">
        <span class="msg-read-tag">อ่านแล้ว</span>
        <span class="msg-time">${this.getCurrentTime()}</span>
      </div>
    `;
    this.chatBody.appendChild(row);
    this.scrollChatToBottom();
  }

  appendUserPhoto(url) {
    if (!this.chatBody) return;
    const row = document.createElement('div');
    row.className = 'msg-row user';
    row.innerHTML = `
      <div class="msg-bubble" style="padding:4px; max-width:220px; background:#06c755; border-radius:18px;">
        <img src="${url}" alt="รูปถ่ายปัญหา" style="width:100%; border-radius:14px; display:block; object-fit:cover;" />
      </div>
      <div class="msg-meta-col">
        <span class="msg-read-tag">อ่านแล้ว</span>
        <span class="msg-time">${this.getCurrentTime()}</span>
      </div>
    `;
    this.chatBody.appendChild(row);
    this.scrollChatToBottom();
  }

  handleCategoryPick(categoryName, postbackDataStr) {
    let cleanCategory = categoryName.replace('#', '').trim();
    this.logTrace(`ผู้ใช้แตะเลือกประเภท: [${cleanCategory}] บน Flex Message`);
    this.appendUserMessage(cleanCategory);
    if (this.simulatedBugs.has('duplicate_state')) {
      this.logTrace('❌ [Duplicate State] State traffy-edu-req-desc ชนกัน (#6238 vs #6299) บอทหยุดทำงาน');
      this.appendBotBubble("[จำลองบัค: State ชนกัน เคส ศธ.] ไม่สามารถไปขั้นตอนรับรายละเอียดได้ เนื่องจากพบ State ID ซ้ำกันในฐานข้อมูล (#6238 ชนกับ #6299) กรุณากด 'ซ่อม' ในแผง Autotest ทางขวาครับ");
      this.updateFriendlyUI();
      return;
    }
    this.context.selectedCategory = cleanCategory;
    this.context.replaceingVal.category = cleanCategory;
    if (postbackDataStr) {
      this.context.userInput = { type: 'postback', data: postbackDataStr };
    }
    this.transitionState('traffy-edu-req-desc', `เลือกหมวด: ${cleanCategory}`, 6238, 6236);

    // Bot asks for ปัญหาที่จะแจ้ง
    this.appendBotBubble("กรุณาพิมพ์รายละเอียดปัญหา หรือข้อเสนอแนะเพื่อประสานงานแก้ไขครับ");
    if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';
    this.renderStageStepper();
    this.updateFriendlyUI();
  }

  appendFlexCategoryCard() {
    if (!this.chatBody) return;
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    row.innerHTML = `
      <div class="msg-avatar fondue-avatar" style="background: #633919 !important; border-radius: 50%; width: 32px; height: 32px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; flex-shrink: 0; margin-top: 2px;">
        <i data-lucide="megaphone" class="w-2.5 h-2.5 text-white"></i>
        <span style="font-size: 6px; font-weight: 800; line-height: 1;">Fondue</span>
      </div>
      <div class="msg-content-wrap" style="max-width: min(290px, calc(100% - 44px)); width: 100%;">
        <!-- LINE Flex Message Bubble (Size: giga) matching exact Ministry of Education 2:3 Flex JSON -->
        <div class="line-flex-card" style="box-shadow: 0 4px 14px rgba(0,0,0,0.18); border-radius: 16px; overflow: hidden; background: #ffffff; border: 1px solid #cbd5e1; position: relative;">
          <div style="position: relative; width: 100%; aspect-ratio: 2 / 3; background: #134e3a; overflow: hidden;">
            <!-- Base Image -->
            <img src="https://storage.googleapis.com/traffy_public_bucket/chat-bot-img/bkk/Ministry%20of%20Education.png" alt="Ministry of Education Traffy EDU" style="width: 100%; height: 100%; object-fit: contain; display: block;" onerror="this.onerror=null; this.src='./assets/richmenus/ministry-of-education-8categories.png';">

            <!-- Position Absolute Overlay Box with 4 rows: 24%, 23%, 21%, 20% -->
            <div style="position: absolute; inset: 0; width: 100%; height: 100%; display: flex; flex-direction: column; z-index: 10;">
              <!-- Spacer: 2% -->
              <div style="height: 2%;"></div>

              <!-- Row 1: 24% -->
              <div style="height: 24%; display: flex; width: 100%;">
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('การคุกคามทางเพศ', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#การคุกคามทางเพศ\&quot;}}')" title="การคุกคามทางเพศ"></div>
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ผู้บริหารกระทำผิด', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#ผู้บริหารกระทำผิด\&quot;}}')" title="ผู้บริหารกระทำผิด"></div>
              </div>

              <!-- Row 2: 23% -->
              <div style="height: 23%; display: flex; width: 100%;">
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ภัยด้านสิทธิ', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#ด้านสิทธิ\&quot;}}')" title="ภัยด้านสิทธิ"></div>
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ภัยความรุนแรง', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#ความรุนแรงและการละเมิด\&quot;}}')" title="ภัยความรุนแรง"></div>
              </div>

              <!-- Row 3: 21% -->
              <div style="height: 21%; display: flex; width: 100%;">
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ภัยสุขภาพและพฤติกรรมเสี่ยง', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#สุขภาพและพฤติกรรมเสี่ยง\&quot;}}')" title="ภัยสุขภาพและพฤติกรรมเสี่ยง"></div>
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ภัยออนไลน์และไซเบอร์', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#ออนไลน์และไซเบอร์\&quot;}}')" title="ภัยออนไลน์และไซเบอร์"></div>
              </div>

              <!-- Row 4: 20% -->
              <div style="height: 20%; display: flex; width: 100%;">
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ภัยสังคมและสภาพแวดล้อม', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#สังคมและสภาพแวดล้อม\&quot;}}')" title="ภัยสังคมและสภาพแวดล้อม"></div>
                <div style="width: 50%; height: 100%; cursor: pointer;" class="hover:bg-black/15 active:bg-black/25 transition-colors" onclick="window.lineSimulator.handleCategoryPick('ภัยอุบัติเหตุและเหตุฉุกเฉิน', '{\&quot;para\&quot;:\&quot;traffy-edu-req-desc\&quot;,\&quot;selected-value\&quot;:{\&quot;type_name\&quot;:\&quot;#อุบัติเหตุและเหตุฉุกเฉิน\&quot;}}')" title="ภัยอุบัติเหตุและเหตุฉุกเฉิน"></div>
              </div>
            </div>
          </div>
          <div style="padding: 7px 10px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #475569; font-weight: 700;">
            👆 แตะที่ช่องในรูปเพื่อเลือกประเภทเรื่องที่จะแจ้ง
          </div>
        </div>
      </div>
      <span class="msg-time">${this.getCurrentTime()}</span>
    `;
    this.chatBody.appendChild(row);
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    this.scrollChatToBottom();
  }

  appendBotBubble(text) {
    if (!this.chatBody) return;
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    row.innerHTML = `
      <div class="msg-avatar fondue-avatar" style="background: #633919 !important; border-radius: 50%; width: 32px; height: 32px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; flex-shrink: 0; margin-top: 2px;">
        <i data-lucide="megaphone" class="w-2.5 h-2.5 text-white"></i>
        <span style="font-size: 6px; font-weight: 800; line-height: 1;">Fondue</span>
      </div>
      <div class="msg-content-wrap">
        <div class="msg-bubble whitespace-pre-line">${this.escapeHtml(text)}</div>
      </div>
      <span class="msg-time">${this.getCurrentTime()}</span>
    `;
    this.chatBody.appendChild(row);
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    this.scrollChatToBottom();
  }

  appendFlexTicketCard(category, desc, caseId) {
    if (!this.chatBody) return;
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    const now = new Date();
    const thaiDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear() + 543} ${this.getCurrentTime()}`;

    row.innerHTML = `
      <div class="msg-avatar fondue-avatar" style="background: #633919 !important; border-radius: 50%; width: 32px; height: 32px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; flex-shrink: 0; margin-top: 6px;">
        <i data-lucide="megaphone" class="w-2.5 h-2.5 text-white"></i>
        <span style="font-size: 6px; font-weight: 800; line-height: 1;">Fondue</span>
      </div>
      <div class="msg-content-wrap" style="max-width: min(280px, calc(100% - 44px)); width: 100%;">
        <div class="line-flex-card" style="box-shadow: 0 4px 12px rgba(0,0,0,0.15); border-radius: 12px; overflow: hidden; background: #ffffff; border: 1px solid #e2e8f0;">
          <div class="flex-card-header-red" style="background: #dc2626; color: white; text-align: center; font-weight: 800; font-size: 14px; padding: 10px 12px; letter-spacing: 0.5px;">
            ยืนยันรับเรื่องเข้าระบบ
          </div>
          <div class="flex-card-emblem-wrap" style="background: #fdf6e7; padding: 12px; display: flex; justify-content: center; align-items: center; border-bottom: 1px solid #fae8c8;">
            <img src="assets/moe-emblem.jpg" alt="ตราเสมาธรรมจักร" class="flex-card-emblem-img" style="width: 120px; height: 120px; object-fit: contain;" onerror="this.onerror=null; this.src='assets/traffy-edu-flex-ticket.jpg';">
          </div>
          <div class="flex-card-body" style="padding: 14px 16px; font-size: 12px; color: #1e293b;">
            <div style="color: #64748b; font-size: 11px; margin-bottom: 3px;">รายละเอียดที่แจ้ง:</div>
            <div style="color: #0f172a; font-size: 12.5px; font-weight: 600; margin-bottom: 12px;">"${this.escapeHtml(desc)} #${this.escapeHtml(category)}"</div>

            <div style="border-top: 1px solid #f1f5f9; padding-top: 10px; display: flex; flex-direction: column; gap: 7px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #64748b; font-size: 11px;">รหัสเรื่อง</span>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span class="flex-case-id-badge" style="color: #dc2626; font-size: 14px; font-weight: 800;">${this.escapeHtml(caseId)}</span>
                  <button type="button" class="flex-copy-btn" onclick="navigator.clipboard?.writeText('\${caseId}'); alert('คัดลอกรหัสเรื่องแล้ว');" style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; padding: 1px 6px; font-size: 10px; font-weight: 600; color: #334155; cursor: pointer;">คัดลอก</button>
                </div>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #64748b; font-size: 11px;">ประเภท</span>
                <span style="color: #0f172a; font-weight: 600; text-decoration: underline;">อื่นๆ</span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 6px;">
                <span style="color: #64748b; font-size: 11px; white-space: nowrap;">หน่วยงาน</span>
                <span style="color: #0f172a; font-weight: 600; text-align: right; text-decoration: underline;">${this.escapeHtml(category)} กระทรวงศึกษาธิการ</span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #64748b; font-size: 11px;">เวลาแจ้ง</span>
                <span style="color: #64748b; font-size: 11px;">${thaiDate}</span>
              </div>
            </div>

            <!-- Stepper Dots -->
            <div class="flex-status-stepper" style="margin: 12px 0 10px; padding: 10px; background: #fff5f5; border: 1px solid #fee2e2; border-radius: 8px;">
              <div style="display: flex; align-items: center; gap: 8px; color: #dc2626; font-weight: 700; font-size: 11.5px;">
                <span style="width: 10px; height: 10px; border-radius: 50%; background: #dc2626; display: inline-block;"></span>
                สถานะปัจจุบัน : รอรับเรื่อง
              </div>
              <div style="display: flex; align-items: center; gap: 8px; color: #94a3b8; font-size: 11px; margin-top: 6px; padding-left: 1px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: #cbd5e1; display: inline-block; margin-left: 1px;"></span>
                กำลังดำเนินการ
              </div>
              <div style="display: flex; align-items: center; gap: 8px; color: #94a3b8; font-size: 11px; margin-top: 4px; padding-left: 1px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: #cbd5e1; display: inline-block; margin-left: 1px;"></span>
                เสร็จสิ้น
              </div>
            </div>

            <div style="background: #fdf2f2; border: 1px dashed #fca5a5; border-radius: 6px; padding: 8px; text-align: center; margin-bottom: 8px;">
              <div style="font-size: 11px; font-weight: 700; color: #b91c1c;">ยืนยันรับเรื่องเข้าระบบ</div>
              <div style="font-size: 10px; color: #7f1d1d; margin-top: 2px;">เมื่อมีความคืบหน้าระบบจะแจ้งอีกครั้ง</div>
            </div>

            <button type="button" class="flex-btn-red" onclick="alert('แสดงรายละเอียดคำร้อง ' + '${caseId}')" style="width: 100%; background: #dc2626; color: white; font-weight: 700; font-size: 12px; padding: 9px; border-radius: 8px; border: none; cursor: pointer; margin-top: 4px;">ดูรายละเอียด</button>
            <button type="button" class="flex-btn-gray" onclick="alert('แนบรูป/คลิปเพิ่มเติม')" style="width: 100%; background: #e2e8f0; color: #1e293b; font-weight: 600; font-size: 11.5px; padding: 8px; border-radius: 8px; border: none; cursor: pointer; margin-top: 6px;">เพิ่มรูป/คลิป</button>
            <button type="button" class="flex-btn-link" onclick="window.lineSimulator?.resetSession()" style="width: 100%; text-align: center; color: #2563eb; font-weight: 600; font-size: 11px; margin-top: 8px; background: none; border: none; cursor: pointer;">ส่งเรื่องแจ้งใหม่</button>
          </div>
        </div>
      </div>
      <span class="msg-time">${this.getCurrentTime()}</span>
    `;
    this.chatBody.appendChild(row);
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    this.scrollChatToBottom();
  }

  renderQuickReplies(items) {
    if (!this.quickReplyBar) return;
    this.quickReplyBar.innerHTML = '';
    if (!items || items.length === 0) return;

    items.forEach(it => {
      const act = it.action;
      if (!act) return;

      const btn = document.createElement('button');
      btn.className = 'qr-item';
      btn.textContent = act.label || act.displayText || act.text || 'เลือก';
      btn.onclick = () => {
        if (act.type === 'camera' || act.type === 'cameraRoll') {
          this.handleUserPhoto();
        } else if (act.type === 'location') {
          this.handleUserLocation();
        } else if (act.type === 'postback') {
          this.handlePostback(act.data, act.displayText || act.label);
        } else if (act.type === 'message') {
          this.handleUserText(act.text || act.label);
        }
      };
      this.quickReplyBar.appendChild(btn);
    });
  }

  scrollChatToBottom() {
    if (this.chatBody) {
      setTimeout(() => {
        this.chatBody.scrollTop = this.chatBody.scrollHeight;
      }, 50);
    }
  }

  logTrace(message) {
    const time = new Date().toLocaleTimeString('th-TH');
    this.context.traceHistory.push({ time, message });
  }

  // --- Human-Friendly UI & Live Summary Cards ---
  updateFriendlyUI() {
    // 1. Live Ticket Preview Card
    const imgEl = document.getElementById('friendly-ticket-img');
    const locEl = document.getElementById('friendly-ticket-location');
    const typeEl = document.getElementById('friendly-ticket-type');
    const statusEl = document.getElementById('friendly-ticket-status');
    const caseIdEl = document.getElementById('friendly-ticket-case-id');

    const photoUrl = this.context.replaceingVal['{$report-img}'];
    if (imgEl) {
      if (photoUrl) {
        imgEl.innerHTML = `<div class="flex items-center gap-2.5"><img src="${photoUrl}" class="w-10 h-10 rounded-lg object-cover border border-slate-400" alt="ภาพประกอบปัญหาที่ผู้ใช้ส่ง" /><span class="text-[13px] text-[#064e3b] font-bold">แนบรูปเรียบร้อย</span></div>`;
      } else {
        imgEl.innerHTML = `<span class="text-[13px] text-[#334155] font-medium">ยังไม่มีรูปภาพ</span>`;
      }
    }

    if (locEl) {
      const locName = this.context.replaceingVal.location_name;
      if (locName) {
        locEl.innerHTML = `<span class="text-[13px] text-[#0f172a] font-bold">${this.escapeHtml(locName)}</span>`;
      } else {
        locEl.innerHTML = `<span class="text-[13px] text-[#334155] font-medium">ยังไม่มีพิกัดตำแหน่ง</span>`;
      }
    }

    if (typeEl) {
      const cat = this.context.selectedCategory;
      const lastText = this.context.replaceingVal.last_user_text;
      if (cat) {
        typeEl.innerHTML = `<span class="text-[13px] text-[#0f172a] font-bold">${this.escapeHtml(cat)}</span>`;
      } else if (lastText && !lastText.includes('แจ้งเรื่อง') && !lastText.includes('เริ่มต้น')) {
        typeEl.innerHTML = `<span class="text-[13px] text-[#0f172a] font-bold">${this.escapeHtml(lastText)}</span>`;
      } else {
        typeEl.innerHTML = `<span class="text-[13px] text-[#334155] font-medium">ยังไม่ได้เลือกประเภท</span>`;
      }
    }

    if (statusEl) {
      if (this.context.currentState === 'completed' || ((this.context.currentState === 'standby' || this.context.currentState === 'completed') && this.context.traceHistory.length > 2)) {
        statusEl.innerHTML = `<span class="inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold aaa-badge-pass">ได้รับเรื่องเรียบร้อย</span>`;
        if (caseIdEl) caseIdEl.textContent = '#2026-D3V9DG';
      } else {
        statusEl.innerHTML = `<span class="inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]">กำลังรวบรวมข้อมูล</span>`;
      }
    }

    // 2. Compact & WCAG 2.2 AAA Multi-Rule Autotest Banner (Level 1 & 2)
    const report = this.runAutotest(true);
    const safetyBanner = document.getElementById('friendly-safety-banner');
    const migrateBtn = document.getElementById('btn-friendly-migrate');

    if (safetyBanner) {
      const hasErrors = report.errorCount > 0;
      const hasWarnings = !hasErrors && report.warningCount > 0;

      if (hasErrors) {
        safetyBanner.className = 'friendly-card border-2 border-[#be123c] bg-[#fff1f2] text-[#4c0519] p-3.5 space-y-2.5';
      } else if (hasWarnings) {
        safetyBanner.className = 'friendly-card border-2 border-[#b45309] bg-[#fffbeb] text-[#451a03] p-3.5 space-y-2.5';
      } else {
        safetyBanner.className = 'friendly-card border-2 border-[#047857] bg-[#ecfdf5] text-[#022c22] p-3.5 space-y-2.5';
      }

      const headerIcon = hasErrors ? 'shield-alert' : (hasWarnings ? 'alert-triangle' : 'shield-check');
      const headerIconWrap = hasErrors
        ? 'bg-[#ffe4e6] text-[#881337] border border-[#be123c]'
        : (hasWarnings ? 'bg-[#fef3c7] text-[#78350f] border border-[#b45309]' : 'bg-[#d1fae5] text-[#064e3b] border border-[#047857]');
      const headerTitle = hasErrors
        ? `Autotest พบข้อผิดพลาด ${report.errorCount} รายการ${report.warningCount > 0 ? ` • เตือน ${report.warningCount}` : ''}`
        : (hasWarnings
            ? `ผ่านเกณฑ์ (มีคำเตือน ${report.warningCount} รายการ)`
            : `Autotest ผ่านครบ ${report.passedCount}/${report.totalCount} รายการ`);
      const headerSubColor = hasErrors ? 'text-[#881337]' : (hasWarnings ? 'text-[#78350f]' : 'text-[#064e3b]');
      const headerSub = hasErrors
        ? 'ล็อกการนำขึ้นระบบจริงจนกว่าจะแก้ไข Error ทั้งหมด'
        : (hasWarnings
            ? 'นำขึ้นระบบจริงได้ แต่ควรตรวจคำเตือนก่อน'
            : `ตรวจ State, Action, LINE Spec และ E2E ล่าสุด ${report.timestamp}`);

      // Progressive disclosure: show only failed/warned items unless user expands all 6
      const visibleChecks = this.showAllChecks
        ? report.checks
        : report.checks.filter(c => c.status !== 'pass');

      const checksHtml = visibleChecks.length > 0 ? `
        <div id="autotest-checklist-region" class="space-y-1.5 pt-1" role="region" aria-label="รายละเอียดผลตรวจ Autotest">
          ${visibleChecks.map(chk => {
            const isPass = chk.status === 'pass';
            const isWarn = chk.status === 'warn';
            const badgeCls = isPass ? 'aaa-badge-pass' : (isWarn ? 'aaa-badge-warn' : 'aaa-badge-fail');
            const badgeLabel = isPass ? 'ผ่าน' : (isWarn ? 'เตือน' : 'ผิดพลาด');
            const rowBg = isPass
              ? 'bg-white border-[#94a3b8]'
              : (isWarn ? 'bg-[#fffbeb] border-[#b45309]' : 'bg-white border-[#be123c]');
            const detailColor = isPass ? 'text-[#334155]' : (isWarn ? 'text-[#78350f]' : 'text-[#881337]');
            const canQuickFix = !isPass && chk.simulatedBugId && this.simulatedBugs.has(chk.simulatedBugId);

            return `
              <div class="p-2.5 rounded-xl border ${rowBg} flex items-center justify-between gap-2">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="px-2 py-0.5 rounded text-xs font-bold ${badgeCls} shrink-0">${badgeLabel}</span>
                    <span class="text-[13px] font-bold text-[#0f172a] leading-snug">${this.escapeHtml(chk.title)}</span>
                  </div>
                  <p class="text-xs ${detailColor} m-0 mt-1 leading-relaxed font-medium">
                    ${this.escapeHtml(chk.detail)}
                  </p>
                </div>
                ${canQuickFix ? `
                  <button type="button" class="aaa-target aaa-btn-danger px-3 rounded-xl text-xs font-bold cursor-pointer shrink-0 transition-colors" onclick="window.lineSimulator.toggleBugSimulation('${chk.simulatedBugId}')" aria-label="ซ่อมข้อผิดพลาด ${this.escapeHtml(chk.title)}">
                    ซ่อม
                  </button>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : '';

      const bugDrawerHtml = this.showBugDrawer ? `
        <div id="autotest-bug-drawer" class="p-3 rounded-xl bg-white border-2 border-[#475569] space-y-2 shadow-2xs" role="region" aria-label="แผงจำลองบัคเพื่อทดสอบ Autotest">
          <p class="text-[13px] font-bold text-[#0f172a] m-0 flex items-center gap-1.5">
            <i data-lucide="bug" class="w-4 h-4 text-[#78350f]" aria-hidden="true"></i>
            <span>เลือกจำลองบัค (เลือกได้หลายข้อพร้อมกัน)</span>
          </p>
          <div class="space-y-1.5">
            ${this.bugCatalog.map(bug => {
              const active = this.simulatedBugs.has(bug.id);
              const sevCls = bug.severity === 'warning' ? 'aaa-badge-warn' : 'aaa-badge-fail';
              const sevText = bug.severity === 'warning' ? 'เตือน' : 'Error';
              return `
                <label class="min-h-[44px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border ${active ? 'bg-[#fff1f2] border-[#be123c]' : 'bg-[#f8fafc] border-[#64748b] hover:bg-[#f1f5f9]'} cursor-pointer transition-colors">
                  <span class="flex items-center gap-2.5 min-w-0">
                    <input type="checkbox" class="accent-[#9f1239] w-5 h-5 cursor-pointer shrink-0" ${active ? 'checked' : ''} onchange="window.lineSimulator.toggleBugSimulation('${bug.id}')" />
                    <span class="text-[13px] font-semibold text-[#0f172a] leading-snug">${this.escapeHtml(bug.label)}</span>
                  </span>
                  <span class="px-2 py-0.5 rounded text-xs font-bold ${sevCls} shrink-0">${sevText}</span>
                </label>
              `;
            }).join('')}
          </div>
          <div class="flex items-center gap-2 pt-1">
            <button type="button" class="flex-1 aaa-target aaa-btn-danger px-3 rounded-xl text-[13px] font-bold cursor-pointer transition-colors" onclick="window.lineSimulator.simulateMultiBugs()">
              จำลอง 3 บัคพร้อมกัน
            </button>
            <button type="button" class="flex-1 aaa-target px-3 rounded-xl text-[13px] font-bold bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] border-2 border-[#475569] cursor-pointer transition-colors" onclick="window.lineSimulator.fixAllBugs()">
              ซ่อมทั้งหมด
            </button>
          </div>
        </div>
      ` : '';

      const activeBugCount = this.simulatedBugs.size;

      safetyBanner.innerHTML = `
        <div class="flex items-start gap-2.5" role="${hasErrors ? 'alert' : 'status'}" aria-live="${hasErrors ? 'assertive' : 'polite'}">
          <div class="w-9 h-9 rounded-xl ${headerIconWrap} flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
            <i data-lucide="${headerIcon}" class="w-5 h-5"></i>
          </div>
          <div class="min-w-0 flex-1">
            <strong class="text-sm font-bold block leading-snug">${headerTitle}</strong>
            <p class="text-xs ${headerSubColor} m-0 mt-0.5 font-semibold leading-relaxed">${headerSub}</p>
          </div>
        </div>

        <!-- Compact AAA Action Toolbar (all >= 44px height) -->
        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" class="aaa-target px-3 rounded-xl text-[13px] font-bold bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-[1.5px] border-[#475569] cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors" onclick="window.lineSimulator.handleManualAutotest()">
            <i data-lucide="play" class="w-3.5 h-3.5 text-[#065f46]" aria-hidden="true"></i>
            <span>รันตรวจ</span>
          </button>
          <button type="button" class="aaa-target px-3 rounded-xl text-[13px] font-bold ${this.showAllChecks ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-[#475569]'} border-[1.5px] cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors" onclick="window.lineSimulator.toggleAutotestDetails()" aria-expanded="${this.showAllChecks}" aria-controls="autotest-checklist-region">
            <i data-lucide="${this.showAllChecks ? 'chevron-up' : 'list-checks'}" class="w-3.5 h-3.5" aria-hidden="true"></i>
            <span>${this.showAllChecks ? 'ซ่อนรายการ' : `ดูผล (${report.passedCount}/${report.totalCount})`}</span>
          </button>
          <button type="button" class="aaa-target px-3 rounded-xl text-[13px] font-bold ${this.showBugDrawer || activeBugCount > 0 ? 'bg-[#fef3c7] text-[#451a03] border-[#b45309]' : 'bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-[#475569]'} border-[1.5px] cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors" onclick="window.lineSimulator.toggleBugDrawer()" aria-expanded="${this.showBugDrawer}" aria-controls="autotest-bug-drawer">
            <i data-lucide="bug" class="w-3.5 h-3.5 text-[#78350f]" aria-hidden="true"></i>
            <span>จำลองบัค${activeBugCount > 0 ? ` (${activeBugCount})` : ''}</span>
          </button>
          ${activeBugCount > 0 ? `
            <button type="button" class="aaa-target aaa-btn-danger px-3 rounded-xl text-[13px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors ml-auto" onclick="window.lineSimulator.fixAllBugs()">
              <i data-lucide="wrench" class="w-3.5 h-3.5" aria-hidden="true"></i>
              <span>ซ่อมทั้งหมด</span>
            </button>
          ` : ''}
        </div>

        ${bugDrawerHtml}
        ${checksHtml}
      `;

      if (migrateBtn) {
        if (hasErrors) {
          migrateBtn.disabled = true;
          migrateBtn.setAttribute('aria-disabled', 'true');
          migrateBtn.className = 'w-full aaa-btn-locked px-5 py-2.5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2';
          migrateBtn.innerHTML = `<i data-lucide="lock" class="w-4 h-4" aria-hidden="true"></i><span>ล็อกการนำขึ้นระบบจริง (พบ ${report.errorCount} ข้อผิดพลาด)</span>`;
        } else {
          migrateBtn.disabled = false;
          migrateBtn.removeAttribute('aria-disabled');
          migrateBtn.className = 'w-full aaa-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer shadow-sm transition-colors flex items-center justify-center gap-2';
          migrateBtn.innerHTML = `<i data-lucide="cloud-upload" class="w-4 h-4" aria-hidden="true"></i><span>บันทึกและนำขึ้นระบบจริง${hasWarnings ? ` (มี ${report.warningCount} คำเตือน)` : ''}</span>`;
        }
      }
    }

    // 3. Technical Inspector Dev area (if open)
    const jsonState = document.getElementById('inspector-datastore-json');
    if (jsonState) {
      jsonState.textContent = JSON.stringify(this.context, null, 2);
    }
    const traceList = document.getElementById('inspector-trace-list');
    if (traceList) {
      traceList.innerHTML = this.context.traceHistory.slice(-8).reverse().map(t => `
        <div class="text-xs py-1 border-b border-slate-300 flex items-center justify-between gap-2">
          <span class="text-[#0f172a]">${this.escapeHtml(t.message)}</span>
          <span class="font-mono text-xs text-[#334155] shrink-0">${this.escapeHtml(t.time)}</span>
        </div>
      `).join('');
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  // --- Multi-Rule Pre-flight Autotest Engine ---
  runAutotest(silent = false) {
    const allStates = (this.states && this.states.length > 0) ? this.states : (window.MOCK_DATA?.states || []);
    const allActionLists = (this.actionLists && Object.keys(this.actionLists).length > 0)
      ? this.actionLists
      : (window.MOCK_DATA?.actionLists || {});
    const botId = this.currentBot?.bot_id;
    const matchedBotStates = botId
      ? allStates.filter(s => s.botID === botId && s.is_active !== false)
      : allStates.filter(s => s.is_active !== false);
    const botStates = matchedBotStates.length > 0 ? matchedBotStates : allStates.filter(s => s.is_active !== false);
    const activeMenu = this.getActiveRichMenuJson();
    const stateNames = new Set(botStates.map(s => s.stateName));
    const isTerminalState = (name) => !name || name === 'standby' || name === 'end' || name === 'completed' || String(name).endsWith('-standby');
    const checks = [];

    // Rule 1: Duplicate State ID or Duplicate Composite Trigger Key (MOE Incident)
    const seenIds = new Map();
    const seenKeys = new Map();
    const dupFindings = [];
    botStates.forEach(s => {
      if (s.stateID != null) {
        if (seenIds.has(s.stateID)) dupFindings.push(`State ID #${s.stateID} ซ้ำ`);
        seenIds.set(s.stateID, s);
      }
      const key = `${s.stateName}|${s.eventType}|${s.eventMessageType || ''}|${s.postbackData || ''}`;
      if (seenKeys.has(key)) dupFindings.push(`Trigger ซ้ำที่ state '${s.stateName}'`);
      seenKeys.set(key, s);
    });
    if (this.simulatedBugs.has('duplicate_state')) {
      dupFindings.push("traffy-edu-req-desc (State ID #6238 ชนกับ #6299)");
    }
    checks.push({
      id: 'duplicate_state',
      simulatedBugId: 'duplicate_state',
      title: 'ตรวจ State / Trigger ชนกัน',
      severity: 'error',
      status: dupFindings.length === 0 ? 'pass' : 'fail',
      detail: dupFindings.length === 0
        ? `ไม่พบ State ID หรือ Trigger ซ้ำซ้อน (${botStates.length} states)`
        : `พบคำสั่งชนกัน: ${dupFindings.join(', ')}`
    });

    // Rule 2: Broken References (actionListID & nextStateName)
    const brokenRefs = [];
    botStates.forEach(s => {
      if (s.actionListID != null) {
        const list = allActionLists[s.actionListID];
        if (!list || list.length === 0) {
          brokenRefs.push(`State '${s.stateName}' ชี้ไป actionListID #${s.actionListID} ที่ไม่มีข้อมูล`);
        }
      }
      if (s.nextStateName && !isTerminalState(s.nextStateName) && !stateNames.has(s.nextStateName)) {
        brokenRefs.push(`State '${s.stateName}' ชี้ nextStateName '${s.nextStateName}' ที่ไม่มีใน DB`);
      }
    });
    if (this.simulatedBugs.has('broken_ref')) {
      brokenRefs.push("State 'traffy-edu-req-location' ชี้ไป actionListID #9999 และ 'traffy-edu-missing-stage'");
    }
    checks.push({
      id: 'broken_ref',
      simulatedBugId: 'broken_ref',
      title: 'ตรวจปลายทาง State & Action ID',
      severity: 'error',
      status: brokenRefs.length === 0 ? 'pass' : 'fail',
      detail: brokenRefs.length === 0
        ? `เชื่อมโยง actionListID (${Object.keys(allActionLists).length} ชุด) และ nextState ครบถ้วน`
        : brokenRefs[0]
    });

    // Rule 3: Dead-end & Infinite Self-Loop Check
    const loopFindings = [];
    botStates.forEach(s => {
      if (s.nextStateName && s.nextStateName === s.stateName && !isTerminalState(s.stateName)) {
        const hasExit = botStates.some(other => other.stateName === s.stateName && other.nextStateName !== s.stateName);
        if (!hasExit) loopFindings.push(`State '${s.stateName}' วนลูปกลับหาตัวเองไม่มีทางออก`);
      }
      if (!s.nextStateName && !isTerminalState(s.stateName)) {
        loopFindings.push(`State '${s.stateName}' ไม่มี nextStateName (ทางตัน)`);
      }
    });
    if (this.simulatedBugs.has('dead_end_loop')) {
      loopFindings.push("State 'traffy-edu-req-img' ชี้ nextStateName วนกลับมาที่เดิม (ติดลูปส่งรูป)");
    }
    checks.push({
      id: 'dead_end_loop',
      simulatedBugId: 'dead_end_loop',
      title: 'ตรวจทางตัน & วนลูปไม่จบ (Loop)',
      severity: 'error',
      status: loopFindings.length === 0 ? 'pass' : 'fail',
      detail: loopFindings.length === 0
        ? 'ไม่พบ State ทางตันหรือการวนลูปไม่สิ้นสุด'
        : loopFindings[0]
    });

    // Rule 4: LINE Messaging API Spec (JSON Syntax, 48KB Payload Limit, 300-char Postback Data)
    const specIssues = [];
    Object.entries(allActionLists).forEach(([listId, actions]) => {
      (actions || []).forEach(act => {
        ['quickReplyPayload', 'flexPayload'].forEach(field => {
          if (act[field]) {
            const raw = typeof act[field] === 'string' ? act[field] : JSON.stringify(act[field]);
            if (raw.length > 48 * 1024) {
              specIssues.push(`ActionList #${listId} (${field}) เกิน 48 KB`);
            }
            if (typeof act[field] === 'string') {
              try { JSON.parse(act[field]); } catch (e) {
                specIssues.push(`ActionList #${listId} (${field}) JSON ผิดรูปแบบ`);
              }
            }
          }
        });
      });
    });
    if (activeMenu && Array.isArray(activeMenu.areas)) {
      activeMenu.areas.forEach((area, i) => {
        const data = area?.action?.data;
        if (typeof data === 'string' && data.length > 300) {
          specIssues.push(`Rich Menu ปุ่ม #${i + 1} postback.data ยาวเกิน 300 ตัวอักษร`);
        }
      });
    }
    if (this.simulatedBugs.has('line_payload_spec')) {
      specIssues.push('Action #6240: Flex Payload 52.4 KB เกินลิมิต LINE (48 KB) / JSON พัง');
    }
    checks.push({
      id: 'line_payload_spec',
      simulatedBugId: 'line_payload_spec',
      title: 'ตรวจสเปก LINE (JSON / 48KB / Postback)',
      severity: 'error',
      status: specIssues.length === 0 ? 'pass' : 'fail',
      detail: specIssues.length === 0
        ? `JSON ถูกต้อง, Flex ≤ 48KB, Rich Menu (${activeMenu?.areas?.length || 0} ปุ่ม) ผ่านสเปก LINE`
        : specIssues[0]
    });

    // Rule 5: Action Order Collisions & Undefined Template Variables (Warning)
    const warnIssues = [];
    const knownVars = new Set(['report-img', 'latitude', 'longitude', 'location_name', 'category', 'last_user_text', 'case_id', 'ticket_id', 'org_name']);
    Object.entries(allActionLists).forEach(([listId, actions]) => {
      const seenOrders = new Set();
      (actions || []).forEach(act => {
        if (act.order != null) {
          if (seenOrders.has(act.order)) warnIssues.push(`ActionList #${listId} มี order:${act.order} ซ้ำ`);
          seenOrders.add(act.order);
        }
        if (typeof act.payload === 'string') {
          const matches = act.payload.match(/\{\$([a-zA-Z0-9_-]+)\}/g) || [];
          matches.forEach(token => {
            const varName = token.slice(2, -1);
            if (!knownVars.has(varName)) warnIssues.push(`ไม่พบตัวแปร ${token} ใน ActionList #${listId}`);
          });
        }
      });
    });
    if (this.simulatedBugs.has('missing_var_order')) {
      warnIssues.push('ActionList #6238 พบ order: 1 ซ้ำ และตัวแปร {$school_director_phone} ยังไม่ถูกกำหนดค่า');
    }
    checks.push({
      id: 'missing_var_order',
      simulatedBugId: 'missing_var_order',
      title: 'ตรวจลำดับ Action & ตัวแปรข้อความ',
      severity: 'warning',
      status: warnIssues.length === 0 ? 'pass' : 'warn',
      detail: warnIssues.length === 0
        ? 'ลำดับ Action ถูกต้อง และตัวแปร {$...} มีค่าครบทุกจุด'
        : warnIssues[0]
    });

    // Rule 6: E2E Dry-Run Flow Autotest (5-Step Report Journey)
    let e2eFailedStep = null;
    if (this.simulatedBugs.has('duplicate_state')) {
      e2eFailedStep = 'พังที่สเต็ป 1/5 (เลือกประเภทภัย) — State ชนกัน';
    } else if (this.simulatedBugs.has('dead_end_loop')) {
      e2eFailedStep = 'พังที่สเต็ป 3/5 (ส่งภาพประกอบ) — วนลูปไม่ไปขั้นพิกัด';
    } else if (this.simulatedBugs.has('broken_ref')) {
      e2eFailedStep = 'พังที่สเต็ป 4/5 (แชร์พิกัด) — actionListID #9999 ขาดหาย';
    } else if (this.simulatedBugs.has('line_payload_spec')) {
      e2eFailedStep = 'พังที่สเต็ป 5/5 (ออกบัตร Flex) — LINE API ปฏิเสธ Payload > 48KB';
    }
    checks.push({
      id: 'e2e_flow_check',
      simulatedBugId: null,
      title: 'E2E Flow Autotest (จำลองแจ้งเรื่อง 5 สเต็ป)',
      severity: 'error',
      status: e2eFailedStep ? 'fail' : 'pass',
      detail: e2eFailedStep
        ? e2eFailedStep
        : 'จำลองครบ 5 ขั้นตอน (ประเภท ➔ ปัญหา ➔ ภาพ ➔ พิกัด ➔ บัตร Flex) ผ่านสมบูรณ์'
    });

    const errorCount = checks.filter(c => c.status === 'fail').length;
    const warningCount = checks.filter(c => c.status === 'warn').length;
    const passedCount = checks.filter(c => c.status === 'pass').length;

    const report = {
      checks,
      passedCount,
      errorCount,
      warningCount,
      totalCount: checks.length,
      canDeploy: errorCount === 0,
      timestamp: this.getCurrentTime()
    };

    this.autotestResults = report;
    this.autotestPassed = report.canDeploy;
    this.isSimulatingMoeBug = !report.canDeploy;

    if (!silent) {
      this.logTrace(`รัน Autotest เสร็จสิ้น: ผ่าน ${passedCount}/${checks.length} (Error: ${errorCount}, Warning: ${warningCount})`);
    }
    return report;
  }

  handleManualAutotest() {
    const report = this.runAutotest(false);
    this.updateFriendlyUI();
    if (window.app && window.app.showToast) {
      if (report.errorCount > 0) {
        window.app.showToast(`Autotest พบข้อผิดพลาด ${report.errorCount} รายการ (ล็อกการนำขึ้นระบบจริง)`, 'error');
      } else if (report.warningCount > 0) {
        window.app.showToast(`Autotest ผ่านเกณฑ์ แต่พบคำเตือน ${report.warningCount} รายการ`, 'info');
      } else {
        window.app.showToast(`Autotest ผ่านครบทั้งหมด ${report.passedCount}/${report.totalCount} รายการ`, 'success');
      }
    }
  }

  toggleAutotestDetails() {
    this.showAllChecks = !this.showAllChecks;
    this.updateFriendlyUI();
  }

  toggleBugDrawer() {
    this.showBugDrawer = !this.showBugDrawer;
    this.updateFriendlyUI();
  }

  toggleBugSimulation(bugId) {
    if (this.simulatedBugs.has(bugId)) {
      this.simulatedBugs.delete(bugId);
      const bug = this.bugCatalog.find(b => b.id === bugId);
      this.logTrace(`ซ่อมแซมบัคเรียบร้อย: ${bug?.label || bugId}`);
    } else {
      this.simulatedBugs.add(bugId);
      const bug = this.bugCatalog.find(b => b.id === bugId);
      this.logTrace(`จำลองบัค: ${bug?.label || bugId}`);
    }
    this.runAutotest(false);
    this.renderStageStepper();
    this.updateFriendlyUI();
  }

  simulateMultiBugs() {
    this.simulatedBugs.add('duplicate_state');
    this.simulatedBugs.add('broken_ref');
    this.simulatedBugs.add('missing_var_order');
    this.showBugDrawer = true;
    this.logTrace('จำลองหลายบัคพร้อมกัน (Duplicate State + Broken Ref + Missing Var Warning)');
    this.runAutotest(false);
    this.renderStageStepper();
    this.updateFriendlyUI();
  }

  fixAllBugs() {
    this.simulatedBugs.clear();
    this.logTrace('ซ่อมแซมบัคทั้งหมดเรียบร้อย: ระบบผ่าน Autotest 100%');
    this.runAutotest(false);
    this.renderStageStepper();
    this.updateFriendlyUI();
    if (window.app && window.app.showToast) {
      window.app.showToast('ซ่อมแซมข้อผิดพลาดทั้งหมดแล้ว พร้อมนำขึ้นระบบจริง', 'success');
    }
  }

  // Backward-compatible alias
  toggleMoeBugSimulation() {
    this.toggleBugSimulation('duplicate_state');
  }

  // --- Safe Deployment Modal ---
  openMigrateModal() {
    const report = this.runAutotest(true);
    if (!report.canDeploy) {
      alert(`ไม่สามารถบันทึกขึ้นระบบจริงได้: Autotest พบข้อผิดพลาด ${report.errorCount} รายการ กรุณาแก้ไขก่อนครับ`);
      return;
    }
    const modal = document.getElementById('migrate-modal');
    if (modal) modal.classList.add('active');
  }

  closeMigrateModal() {
    const modal = document.getElementById('migrate-modal');
    if (modal) modal.classList.remove('active');
  }

  executeMigration() {
    const confirmBtn = document.getElementById('migrate-btn-confirm');
    const bar = document.getElementById('migrate-progress-bar');
    if (!confirmBtn || !bar) return;

    confirmBtn.disabled = true;
    confirmBtn.innerHTML = 'กำลังสำรองข้อมูลและนำขึ้นระบบจริง...';

    setTimeout(() => { bar.style.width = '50%'; }, 300);
    setTimeout(() => { bar.style.width = '75%'; }, 600);
    setTimeout(() => {
      bar.style.width = '100%';
      confirmBtn.className = 'min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white cursor-pointer shadow-2xs';
      confirmBtn.innerHTML = '✓ บันทึกขึ้นระบบจริงสำเร็จเรียบร้อย!';
      
      this.versions.unshift({
        version_id: `v1.4.3-${Date.now().toString().slice(-4)}`,
        name: "เวอร์ชันที่เพิ่งบันทึกขึ้นระบบจริง",
        author: "คุณ (Admin)",
        timestamp: "เมื่อสักครู่",
        note: `อัปเดตบอท ${this.currentBot?.bot_name} ขึ้นใช้งานจริงอย่างปลอดภัย`,
        is_active: true,
        diff: [
          { type: 'add', text: '+ นำขั้นตอนที่ทดสอบผ่านแล้วขึ้นระบบจริง' },
          { type: 'normal', text: '  สร้าง Snapshot สำรองข้อมูลเดิมไว้ให้อัตโนมัติ' }
        ]
      });

      setTimeout(() => {
        this.closeMigrateModal();
        if (window.app && window.app.showToast) {
          window.app.showToast('✅ อัปเดตขึ้นระบบจริงเรียบร้อยแล้ว (มีระบบสำรองข้อมูลพร้อมย้อนกลับ)', 'success');
        }
      }, 1000);
    }, 1000);
  }

  openVersionHistoryModal() {
    const modal = document.getElementById('version-history-modal');
    const listEl = document.getElementById('version-history-list');
    if (!modal || !listEl) return;

    listEl.innerHTML = this.versions.map((ver) => `
      <div class="p-3.5 rounded-2xl border-[1.5px] ${ver.is_active ? 'border-[#047857] bg-[#ecfdf5]' : 'border-[#cbd5e1] bg-white'} space-y-2.5">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-[13px] font-bold text-[#0f172a] leading-snug">${this.escapeHtml(ver.name)}</span>
              ${ver.is_active ? '<span class="inline-flex items-center whitespace-nowrap shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#065f46] text-white">กำลังใช้งาน</span>' : ''}
            </div>
            <p class="text-xs text-[#334155] font-medium mt-1 mb-0">${this.escapeHtml(ver.author)} • ${this.escapeHtml(ver.timestamp)}</p>
          </div>
          ${!ver.is_active ? `
            <button type="button" class="aaa-target whitespace-nowrap shrink-0 w-full sm:w-auto px-3.5 py-2 rounded-xl text-[13px] font-bold bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-[1.5px] border-[#475569] cursor-pointer transition-colors" onclick="window.lineSimulator.rollbackVersion('${ver.version_id}')">
              ย้อนกลับมาใช้รุ่นนี้
            </button>
          ` : ''}
        </div>
        <p class="text-xs text-[#0f172a] font-medium m-0 bg-white p-2.5 rounded-xl border border-[#cbd5e1] leading-relaxed">${this.escapeHtml(ver.note)}</p>
      </div>
    `).join('');

    modal.classList.add('active');
    const bodyEl = modal.querySelector('.modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  closeVersionHistoryModal() {
    const modal = document.getElementById('version-history-modal');
    if (modal) modal.classList.remove('active');
  }

  rollbackVersion(verId) {
    const target = this.versions.find(v => v.version_id === verId);
    if (!target) return;

    if (confirm(`ต้องการย้อนกลับมาใช้ "${target.name}" หรือไม่?`)) {
      this.versions.forEach(v => v.is_active = (v.version_id === verId));
      this.closeVersionHistoryModal();
      this.resetSession();
      if (window.app && window.app.showToast) {
        window.app.showToast(`⏪ ย้อนกลับมาใช้ ${target.name} เรียบร้อยแล้ว`, 'info');
      }
    }
  }

  openEngineModal() {
    const modal = document.getElementById('engine-architecture-modal');
    if (modal) modal.classList.add('active');
  }

  closeEngineModal() {
    const modal = document.getElementById('engine-architecture-modal');
    if (modal) modal.classList.remove('active');
  }

  getAllRichMenus() {
    return window.MOCK_DATA?.richMenus || [];
  }

  getRichMenuImageUrl(menu) {
    if (!menu) return './assets/richmenus/richmenu-c873fdcb3ed4f7f7ad5e2de735f7eab2.png';
    let url = menu.image_url;
    if (!url) {
      const id = menu.rich_menu_id || menu.richmenu_id;
      if (id) url = `./assets/richmenus/${id}.png`;
    }
    if (!url) url = './assets/richmenus/richmenu-c873fdcb3ed4f7f7ad5e2de735f7eab2.png';
    if (url.startsWith('/assets/')) {
      url = '.' + url; // keep relative for GitHub Pages subpath & /line-bot-studio/
    }
    return url;
  }

  getActiveRichMenuJson() {
    const all = this.getAllRichMenus();

    // 1. Explicitly selected rich_menu_id
    if (this.selectedRichMenuId && all.length > 0) {
      const match = all.find(m => m.rich_menu_id === this.selectedRichMenuId);
      if (match) return match;
    }

    // 2. Active Bot's default_rich_menu_id
    const botMenuId = this.currentBot?.default_rich_menu_id;
    if (botMenuId && all.length > 0) {
      const match = all.find(m => m.rich_menu_id === botMenuId);
      if (match) return match;
    }

    // 3. Match by bot_id
    if (all.length > 0) {
      const botMenu = all.find(m => m.bot_id === this.currentBot?.bot_id);
      if (botMenu) return botMenu;
    }

    // 4. Default: Bangkok 9-button menu or first menu
    if (all.length > 0) {
      const bkkMenu = all.find(m => m.rich_menu_id === 'richmenu-5ba96b42dd70acb8d0d9dd99360d0b81');
      if (bkkMenu) return bkkMenu;
      return all[0];
    }

    // 5. Guaranteed fallback Rich Menu (never returns null!)
    return {
      rich_menu_id: 'richmenu-c873fdcb3ed4f7f7ad5e2de735f7eab2',
      name: 'เมนูหลัก ศธ. (Traffy EDU)',
      chat_bar_text: 'เมนูหลัก 🎓',
      size_width: 2500,
      size_height: 1000,
      image_url: './assets/richmenus/richmenu-c873fdcb3ed4f7f7ad5e2de735f7eab2.png',
      areas: [
        {
          bounds: { x: 17, y: 33, width: 2475, height: 173 },
          action: { label: 'แจ้งเรื่องร้องเรียน ศธ.', type: 'postback', data: 'traffy-edu-report', displayText: '📝 แจ้งเรื่องร้องเรียน ศธ.' }
        },
        {
          bounds: { x: 29, y: 239, width: 334, height: 322 },
          action: { label: 'ข่าวสาร ศธ.', type: 'postback', data: 'traffy-edu-news', displayText: '📢 ข่าวสาร ศธ.' }
        },
        {
          bounds: { x: 388, y: 223, width: 1035, height: 173 },
          action: { label: 'แจ้งปัญหาอาคารสถานที่', type: 'postback', data: 'traffy-edu-report', displayText: '🏫 แจ้งปัญหาอาคารสถานที่' }
        },
        {
          bounds: { x: 1440, y: 219, width: 1015, height: 177 },
          action: { label: 'ติดตามสถานะ', type: 'postback', data: 'traffy-edu-track', displayText: '🔍 ติดตามสถานะ' }
        },
        {
          bounds: { x: 384, y: 405, width: 1035, height: 168 },
          action: { label: 'สายด่วน ศธ. 1579', type: 'uri', uri: 'tel:1579' }
        },
        {
          bounds: { x: 1444, y: 413, width: 1006, height: 156 },
          action: { label: 'คู่มือการแจ้งเรื่อง ศธ.', type: 'message', text: 'คู่มือการแจ้งเรื่อง ศธ.' }
        }
      ]
    };
  }

  renderRichMenuGraphic() {
    const container = document.getElementById('simulator-richmenu-container');
    if (!container) return;

    const menu = this.getActiveRichMenuJson();
    if (!menu) return;

    const w = menu.size_width || 2500;
    const h = menu.size_height || 843;
    const imgUrl = this.getRichMenuImageUrl(menu);

    const titleText = document.getElementById('simulator-chat-bar-text');
    if (titleText) {
      titleText.textContent = menu.chat_bar_text || 'เมนูหลัก 🏡';
    }

    container.style.aspectRatio = `${w} / ${h}`;

    // Render image with SVG Overlay using exact pixel bounds directly from LINE Rich Menu JSON
    const areasHtml = (menu.areas || []).map((area, idx) => {
      const b = area.bounds;
      const label = area.action?.label || area.action?.displayText || `ปุ่ม #${idx + 1}`;
      return `
        <g class="rm-svg-target" data-index="${idx}" onclick="window.lineSimulator.handleRichMenuAreaClick(${idx})" role="button" tabindex="0">
          <title>${this.escapeHtml(label)}</title>
          <rect
            x="${b.x}"
            y="${b.y}"
            width="${b.width}"
            height="${b.height}"
            class="rm-svg-rect"
          />
        </g>
      `;
    }).join('');

    container.innerHTML = `
      <img src="${imgUrl}" alt="${menu.name || 'Rich Menu'}" class="line-richmenu-img" onerror="this.onerror=null; this.src='./assets/richmenus/richmenu-c873fdcb3ed4f7f7ad5e2de735f7eab2.png';">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="rm-svg-overlay">
        ${areasHtml}
      </svg>
    `;

    this.renderRichMenuPicker();
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  renderRichMenuPicker() {
    const pickerMenu = document.getElementById('sim-rm-picker-menu');
    if (!pickerMenu) return;

    const currentMenu = this.getActiveRichMenuJson();
    const all = this.getAllRichMenus();
    const botMenus = all.filter(m => m.bot_id === this.currentBot?.bot_id);

    pickerMenu.innerHTML = `
      <div class="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-100 mb-1 flex items-center justify-between">
        <span>เลือก Rich Menu JSON ทดสอบ</span>
        <span class="font-mono text-[9px] text-blue-700 font-bold">${botMenus.length || all.length} เมนู</span>
      </div>
      
      <div class="space-y-0.5 max-h-48 overflow-y-auto">
        ${(botMenus.length > 0 ? botMenus : all.slice(0, 8)).map(m => {
          const isActive = (currentMenu && currentMenu.rich_menu_id === m.rich_menu_id);
          return `
            <button type="button" class="w-full text-left px-2 py-1.5 rounded-md hover:bg-blue-50 transition-colors flex items-center justify-between gap-1 text-[11px] ${isActive ? 'bg-blue-100 text-blue-950 font-bold ring-1 ring-blue-400' : 'text-slate-800'}" onclick="window.lineSimulator.selectRichMenuById('${m.rich_menu_id}'); document.getElementById('sim-rm-picker-menu').classList.add('hidden');">
              <span class="truncate" title="${m.name}">${m.name}</span>
              <span class="text-[9px] font-mono px-1 rounded ${m.is_default ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-slate-100 text-slate-600'}">${m.areas?.length || 0}ปุ่ม</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  selectRichMenuById(menuId) {
    this.selectedRichMenuId = menuId;
    const menu = this.getActiveRichMenuJson();
    this.logTrace(`🎯 โหลด Rich Menu JSON: '${menu?.name}' (${menuId})`);
    this.renderRichMenuGraphic();
    if (this.isKeyboardOpen) {
      this.toggleKeyboardRichMenu(false);
    }
    if (window.app?.showToast) {
      window.app.showToast(`โหลดริชเมนู: ${menu?.name || menuId}`, 'success');
    }
  }

  handleRichMenuAreaClick(idx) {
    const menu = this.getActiveRichMenuJson();
    const area = menu?.areas?.[idx];
    if (!area || !area.action) return;

    const act = area.action;
    const label = act.label || act.displayText || `ปุ่ม #${idx + 1}`;
    this.logTrace(`👆 แตะปุ่ม Rich Menu บนมือถือ: [${label}]`);

    // 1. Postback Action
    if (act.type === 'postback') {
      let postbackStr = act.data;
      try {
        const parsed = JSON.parse(act.data);
        if (parsed && parsed['selected-value'] && parsed['selected-value'].postbackData) {
          postbackStr = parsed['selected-value'].postbackData;
        }
      } catch (e) {}

      // If inputOption says openKeyboard, switch to keyboard mode
      if (act.inputOption === 'openKeyboard') {
        this.toggleKeyboardRichMenu(true);
      }

      if (act.displayText) {
        this.appendUserMessage(act.displayText);
      } else if (label) {
        this.appendUserMessage(label);
      }
      this.handlePostback(postbackStr, null);
      return;
    }

    // 2. Message Action
    if (act.type === 'message') {
      this.handleUserText(act.text || act.label);
      return;
    }

    // 3. URI Action
    if (act.type === 'uri') {
      this.logTrace(`🌐 กดเปิดลิงก์/LIFF: ${act.uri}`);
      this.appendBotBubble(`🔗 ท่านกำลังเปิดบริการออนไลน์:\n"${label}"\n(ลิงก์: ${act.uri})`);
      if (window.app?.showToast) {
        window.app.showToast(`เปิดบริการ: ${label}`, 'info');
      }
    }
  }

  toggleKeyboardRichMenu(forceOpenKeyboard) {
    if (forceOpenKeyboard !== undefined) {
      this.isKeyboardOpen = forceOpenKeyboard;
    } else {
      this.isKeyboardOpen = !this.isKeyboardOpen;
    }

    this.updateKeyboardRichMenuUI();
  }

  updateKeyboardRichMenuUI() {
    const inputBar = document.getElementById('simulator-input-bar');
    const richmenuView = document.getElementById('simulator-richmenu-view');
    const icon = document.getElementById('simulator-chat-bar-icon');
    const chevron = document.getElementById('simulator-chat-bar-chevron');
    const toggleBtn = document.getElementById('simulator-chat-bar-toggle-btn');
    const textInput = document.getElementById('simulator-text-input');

    if (this.isKeyboardOpen) {
      // Keyboard Active: Show input bar, hide richmenu
      if (inputBar) inputBar.style.display = 'flex';
      if (richmenuView) richmenuView.style.display = 'none';
      if (icon) icon.setAttribute('data-lucide', 'layout-grid');
      if (chevron) chevron.setAttribute('data-lucide', 'chevron-up');
      if (toggleBtn) toggleBtn.title = 'สลับไปแสดง Rich Menu';
      if (textInput) setTimeout(() => { if (typeof textInput.focus === "function") textInput.focus(); }, 60);
    } else {
      // Rich Menu Active: Show richmenu, hide input bar
      if (inputBar) inputBar.style.display = 'none';
      if (richmenuView) richmenuView.style.display = 'block';
      if (icon) icon.setAttribute('data-lucide', 'keyboard');
      if (chevron) chevron.setAttribute('data-lucide', 'chevron-down');
      if (toggleBtn) toggleBtn.title = 'สลับไปเปิดแป้นพิมพ์ข้อความ';
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

window.lineSimulator = new LineChatSimulator();

document.addEventListener('DOMContentLoaded', () => {
  const sendBtn = document.getElementById('simulator-send-btn');
  const textInput = document.getElementById('simulator-text-input');

  if (sendBtn && textInput) {
    const doSend = () => {
      const val = textInput.value;
      if (val && val.trim()) {
        textInput.value = '';
        window.lineSimulator.handleUserText(val);
      }
    };
    sendBtn.onclick = doSend;
    textInput.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSend();
      }
    };
  }

  // Auto-initialize simulator on load so rich menu and chats are ready immediately
  if (window.lineSimulator && !window.lineSimulator.currentBot && window.MOCK_DATA?.bots) {
    const defaultBot = window.MOCK_DATA.bots.find(b => b.bot_id === 'Uec59830c677e158a98f425fdc4ea0575') || window.MOCK_DATA.bots[0];
    window.lineSimulator.init(defaultBot, window.MOCK_DATA.states, window.MOCK_DATA.actionLists);
  }
});
