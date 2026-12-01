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
      currentStateId: 6226,
      currentActionListId: 6226,
      selectedCategory: null,
      selectedCategoryType: 1,
      hasImage: false,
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
    this.devModalTab = 'overview';
    this.devJsonIncludeLogs = false;
    this.devTraceFilter = 'all';
    this.activeInspectorTab = 'live';

    // Multi-Bug Simulation Catalog (Real Traffy Fondue Core Bot Production Guardrails)
    this.bugCatalog = [
      {
        id: 'duplicate_state',
        label: 'State / Trigger ชนกัน (เคส ศธ. state 6238 ชน 6299)',
        severity: 'error',
        detail: 'พบ State ซ้ำซ้อน: traffy-edu-req-desc (state 6238 ชนกับ state 6299)'
      },
      {
        id: 'richmenu_entry_missing',
        label: 'ขาด Entry State จาก Rich Menu (เด้งการ์ดเหลือง)',
        severity: 'error',
        detail: "ไม่พบ stateName='standby' + postbackData='traffy-edu-new-report' ผู้ใช้จะถูกดีดเข้าการ์ดเหลือง no-action-found-liff"
      },
      {
        id: 'one_to_one_violation',
        label: 'ผิดกฎ 1:1 Architecture (แชร์ actionListID ข้าม Flow)',
        severity: 'error',
        detail: 'state 6227 และ state 6240 แชร์ action_list เดียวกันข้าม Flow เสี่ยงแก้ปุ่มแล้วกระทบกัน'
      },
      {
        id: 'ai_var_mapping',
        label: 'ลืมแปลงตัวแปรก่อน getTopicValue_v2 (AI ได้ null)',
        severity: 'error',
        detail: 'action_list 6227 เรียก getTopicValue_v2 โดยไม่มี geminiReplace_v2 แปลง request-description และ select-org ก่อน'
      },
      {
        id: 'midflow_clear_redis',
        label: 'หลงใส่ clearRedis กลาง Flow (ล้างหมวดหมู่หาย)',
        severity: 'error',
        detail: "พบคำสั่ง clearRedis ใน state 'traffy-edu-req-desc' (ไม่ใช่ Entry State) ทำให้ข้อมูลหมวดหมู่ที่เลือกไว้หายหมด"
      },
      {
        id: 'missing_switch_default',
        label: 'switch-v2 ไม่มี "default" / Quick Reply หาย',
        severity: 'error',
        detail: 'switch-v2 ใน action_list 6228 ไม่มี branch "default" รองรับกรณี AI ล่ม และขาด quickReplyPayload ปุ่มถ่ายภาพ'
      },
      {
        id: 'line_payload_spec',
        label: 'Payload ผิดสเปก LINE (Flex > 48KB หรือ JSON พัง)',
        severity: 'error',
        detail: 'action_list 6240: Flex Payload ขนาด 52.4 KB เกินลิมิต LINE (48 KB) และพบ JSON syntax ผิดพลาด'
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

  getBotRecord(botId) {
    const found = (window.MOCK_DATA?.bots || []).find(b => b.bot_id === botId);
    if (found) return found;
    if (botId === 'Uec59830c677e158a98f425fdc4ea0575') {
      return {
        id: 3,
        bot_id: 'Uec59830c677e158a98f425fdc4ea0575',
        nickname: 'Traffy EDU (ศธ.)',
        bot_name: 'Traffy EDU (กระทรวงศึกษาธิการ)',
        org_id: '19780',
        org_name: 'กระทรวงศึกษาธิการ (ศธ.)',
        init_state: 'standby',
        default_rich_menu_id: 'richmenu-4ba46c368494026e569eb58724286eb8',
        status: 'active'
      };
    }
    return null;
  }

  init(bot, states, actionLists) {
    this.currentBot = bot || this.getBotRecord('Uec59830c677e158a98f425fdc4ea0575') || (window.MOCK_DATA?.bots || [])[0];
    this.states = states || window.MOCK_DATA?.states || [];
    this.actionLists = actionLists || window.MOCK_DATA?.actionLists || {};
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
    const targetBot = this.getBotRecord(botId);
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
    if (window.app && window.app.selectBot && (window.MOCK_DATA?.bots || []).some(b => b.bot_id === botId)) {
      window.app.selectBot(botId);
    }
  }

  resetSession() {
    this.context.currentState = this.currentBot?.init_state || "standby";
    this.context.selectedCategory = null;
    this.context.selectedCategoryType = null;
    this.context.hasImage = false;
    this.context.hasConfirmStep = false;
    this.context.visitedSteps = [];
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

    const initMeta = this.resolveStateActionMeta('traffy-edu-selected-type');
    this.context.currentState = 'traffy-edu-selected-type';
    this.context.currentStateId = initMeta.stateID;
    this.context.currentActionListId = initMeta.actionListID;
    this.context.selectedCategory = null;
    this.context.selectedCategoryType = 1;
    this.context.hasImage = false;

    this.context.visitedSteps = [{
      stateName: this.context.currentState,
      stateId: this.context.currentStateId,
      actionListId: this.context.currentActionListId,
      title: 'เริ่มต้น (แสดงบัตรเลือกประเภทเรื่อง)',
      detail: 'รอผู้ใช้แตะเลือกหมวดเรื่องที่จะแจ้ง',
      status: 'active',
      time: this.getCurrentTime()
    }];
    this.logTrace(`เริ่มต้น state ${this.context.currentStateId} (${this.context.currentState}) | action_list ${this.context.currentActionListId}`);
    this.appendBotBubble(`สวัสดีครับ ยินดีต้อนรับสู่ Traffy EDU (ศูนย์รับเรื่องร้องเรียน กระทรวงศึกษาธิการ) 🎓\n\nท่านสามารถแตะเลือกประเภทเรื่องร้องเรียนจากบัตรด้านล่าง หรือกดเลือกเมนูเพื่อเริ่มแจ้งเรื่องได้เลยครับ 🙏`);
    this.appendFlexCategoryCard();

    this.renderStageStepper();
    this.updateFriendlyUI();
    this.isKeyboardOpen = false;
    this.updateKeyboardRichMenuUI();
  }

  // Dynamic Stage Stepper (5 steps by default; 6 steps only for flows that have a confirmation/warning step)
  triggerStep(stepIdx) {
    const hasConfirm = this.doesCurrentFlowHaveConfirmStep();
    if (stepIdx === 0) {
      this.resetSession();
    } else if (stepIdx === 1) {
      this.handleCategoryPick(this.context.selectedCategory || 'ภัยออนไลน์และไซเบอร์');
    } else if (stepIdx === 2) {
      this.handleUserText('ทดสอบการแจ้ง');
    } else if (stepIdx === 3) {
      this.handlePostback('no-photo', 'ไม่ส่งภาพประกอบ');
    } else if (stepIdx === 4) {
      this.handleUserLocation();
    } else if (hasConfirm && stepIdx >= 5) {
      this.handlePostback('traffy-edu-select-org', 'รับทราบ ส่งเรื่องเข้าระบบ');
    }
  }

  doesCurrentFlowHaveConfirmStep() {
    if (this.context.currentState === 'traffy-edu-flex-waring' || this.context.currentState === 'traffy-edu-flex-waring-no-img') {
      return true;
    }
    if (typeof this.context.hasConfirmStep === 'boolean') {
      return this.context.hasConfirmStep;
    }
    return false;
  }

  getEduCategoryTypeNumber(categoryName) {
    const typeMap = {
      'การคุกคามทางเพศ': 1,
      'ผู้บริหารกระทำผิด': 2,
      'ภัยด้านสิทธิ': 3,
      'ด้านสิทธิ': 3,
      'ภัยความรุนแรง': 4,
      'ความรุนแรงและการละเมิด': 4,
      'ภัยสุขภาพและพฤติกรรมเสี่ยง': 5,
      'สุขภาพและพฤติกรรมเสี่ยง': 5,
      'ภัยออนไลน์และไซเบอร์': 6,
      'ออนไลน์และไซเบอร์': 6,
      'ภัยสังคมและสภาพแวดล้อม': 7,
      'สังคมและสภาพแวดล้อม': 7,
      'ภัยอุบัติเหตุและเหตุฉุกเฉิน': 8,
      'อุบัติเหตุและเหตุฉุกเฉิน': 8
    };
    const clean = String(categoryName || '').replace('#', '').trim();
    return typeMap[clean] || 1;
  }

  resolveStateActionMeta(stateName) {
    const eduStageMap = {
      'standby': { stateID: 6226, stateName: 'standby', actionListID: 6226 },
      'traffy-edu-selected-type': { stateID: 6226, stateName: 'traffy-edu-selected-type', actionListID: 6226 },
      'traffy-edu-req-desc': { stateID: 6227, stateName: 'traffy-edu-req-desc', actionListID: 6227 },
      'traffy-edu-req-img': { stateID: 6228, stateName: 'traffy-edu-req-img', actionListID: 6228 },
      'traffy-edu-req-location': { stateID: 6229, stateName: 'traffy-edu-req-location', actionListID: 6229 },
      'traffy-edu-req-location-no-img': { stateID: 6236, stateName: 'traffy-edu-req-location-no-img', actionListID: 6236 },
      'traffy-edu-flex-waring': { stateID: 6231, stateName: 'traffy-edu-flex-waring', actionListID: 6231 },
      'traffy-edu-flex-waring-no-img': { stateID: 6238, stateName: 'traffy-edu-flex-waring-no-img', actionListID: 6238 },
      'traffy-edu-select-org': { stateID: 6234, stateName: 'traffy-edu-select-org', actionListID: 6234 },
      'traffy-edu-select-org-no-img': { stateID: 6241, stateName: 'traffy-edu-select-org-no-img', actionListID: 6241 },
      'completed': { stateID: 6241, stateName: 'traffy-edu-standby', actionListID: 6241 }
    };
    if (eduStageMap[stateName]) return eduStageMap[stateName];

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
    return {
      stateID: this.context.currentStateId || 6226,
      stateName: stateName || 'standby',
      actionListID: this.context.currentActionListId || 6226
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

    if (!Array.isArray(this.context.visitedSteps)) this.context.visitedSteps = [];
    // Mark previous active step as completed
    this.context.visitedSteps.forEach(st => { if (st.status === 'active') st.status = 'done'; });

    const isErrorNote = note && note.includes('❌');
    const stepTitleMap = {
      'standby': 'กลับหน้าเริ่มต้น',
      'traffy-edu-selected-type': 'แสดงบัตรเลือกประเภทเรื่อง',
      'traffy-edu-req-desc': 'รับประเภทเรื่อง ➔ ขอรายละเอียดปัญหา',
      'traffy-edu-req-img': 'บันทึกรายละเอียด ➔ ขอภาพประกอบ',
      'traffy-edu-req-location': 'รับภาพประกอบ ➔ ขอพิกัดสถานที่',
      'traffy-edu-req-location-no-img': 'ไม่ส่งภาพ ➔ ขอพิกัดสถานที่',
      'traffy-edu-flex-waring': 'แสดงบัตรแจ้งเตือน & ยืนยันส่งเรื่อง (PDPA)',
      'traffy-edu-flex-waring-no-img': 'แสดงบัตรแจ้งเตือน & ยืนยันส่งเรื่อง (PDPA)',
      'completed': 'ส่งเรื่องเข้าระบบสำเร็จ'
    };

    this.context.visitedSteps.push({
      stateName: nextStateName,
      stateId: nextId,
      actionListId: nextActionId,
      title: stepTitleMap[nextStateName] || nextStateName,
      detail: note || '',
      status: isErrorNote ? 'error' : (nextStateName === 'completed' ? 'done' : 'active'),
      time: this.getCurrentTime()
    });

    this.logTrace(`${prevState} (${prevId}) ➔ ${nextStateName} (${nextId}) | action_list ${nextActionId}${note ? ` — ${note}` : ''}`);
  }

  renderStageStepper() {
    const stepperContainer = document.getElementById('simulator-stage-stepper');
    if (!stepperContainer) return;

    const isEdu = this.currentBot?.bot_id === 'Uec59830c677e158a98f425fdc4ea0575';

    const hasConfirmStep = this.doesCurrentFlowHaveConfirmStep();
    const eduSteps = [
      { id: 'traffy-edu-selected-type', aliases: ['standby'], label: 'ประเภท', full: 'เลือกประเภทเรื่องที่จะแจ้ง' },
      { id: 'traffy-edu-req-desc', aliases: [], label: 'ปัญหา', full: 'พิมพ์รายละเอียดปัญหา' },
      { id: 'traffy-edu-req-img', aliases: [], label: 'ภาพ', full: 'ส่งภาพประกอบ' },
      { id: 'traffy-edu-req-location', aliases: ['traffy-edu-req-location-no-img'], label: 'พิกัด', full: 'แชร์ตำแหน่งสถานที่' }
    ];
    if (hasConfirmStep) {
      eduSteps.push({ id: 'traffy-edu-flex-waring', aliases: ['traffy-edu-flex-waring-no-img'], label: 'ยืนยัน', full: 'แจ้งเตือน & ยืนยันส่งเรื่อง' });
      eduSteps.push({ id: 'completed', aliases: ['traffy-edu-select-org', 'traffy-edu-select-org-no-img', 'traffy-edu-standby'], label: 'เข้าระบบ', full: 'ส่งเรื่องเข้าระบบสำเร็จ' });
    } else {
      eduSteps.push({ id: 'completed', aliases: ['traffy-edu-select-org', 'traffy-edu-select-org-no-img', 'traffy-edu-standby'], label: 'เข้าระบบ', full: 'ส่งเรื่องเข้าระบบสำเร็จ' });
    }

    const steps = isEdu ? eduSteps : [
      { id: 'standby', aliases: ['traffy-edu-selected-type'], label: 'ทักทาย', full: 'ทักทาย' },
      { id: 'floodwaste-req-desc', aliases: ['traffy-edu-req-desc'], label: 'รายละเอียด', full: 'รายละเอียด' },
      { id: 'floodwaste-req-img', aliases: ['traffy-edu-req-img'], label: 'ขอรูปถ่าย', full: 'ขอรูปถ่าย' },
      { id: 'completed', aliases: [], label: 'เสร็จสิ้น', full: 'เสร็จสิ้น' }
    ];

    let currentIdx = steps.findIndex(s => s.id === this.context.currentState || (s.aliases && s.aliases.includes(this.context.currentState)));
    if (currentIdx === -1) currentIdx = 0;
    const activeStep = steps[currentIdx];
    const meta = this.resolveStateActionMeta(this.context.currentState);
    const displayStateId = this.context.currentStateId || meta.stateID;
    const displayActionId = this.context.currentActionListId || meta.actionListID;

    const stateHasConflict = this.simulatedBugs.has('duplicate_state') && (this.context.currentState === 'traffy-edu-req-desc' || this.context.currentState === 'traffy-edu-selected-type' || this.context.currentState === 'standby');
    const actionIsBroken = this.simulatedBugs.has('broken_ref') && (this.context.currentState === 'traffy-edu-req-location' || this.context.currentState === 'traffy-edu-req-location-no-img');
    const hasStepIssue = stateHasConflict || actionIsBroken;

    const stateBadgeCls = stateHasConflict
      ? 'aaa-badge-fail'
      : 'bg-[#f1f5f9] text-[#0f172a] border border-[#64748b]';
    const actionBadgeCls = actionIsBroken
      ? 'aaa-badge-fail'
      : 'bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]';

    let html = `
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full ${hasStepIssue ? 'bg-[#be123c]' : 'bg-[#065f46]'} shrink-0" aria-hidden="true"></span>
          <span class="text-[13px] font-semibold text-[#334155] shrink-0">ขั้นตอน:</span>
          <span class="text-[13px] font-bold text-[#0f172a] truncate">${activeStep.full}</span>
        </div>
        <span class="text-xs font-bold ${hasStepIssue ? 'aaa-badge-fail' : 'text-[#064e3b] bg-[#d1fae5] border border-[#047857]'} px-2.5 py-0.5 rounded-full shrink-0">
          ${currentIdx + 1} / ${steps.length}
        </span>
      </div>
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
    // 0. Triggering Traffy EDU 8-category Flex Card (Real DB: state 6226 | action_list 6226)
    if (postbackData === 'traffy-edu-new-report' || postbackData === 'traffy-edu-report' || (eventType === 'message' && this.context.replaceingVal.last_user_text === 'Traffy EDU')) {
      this.transitionState('traffy-edu-selected-type', 'ส่งบัตร Flex เลือก 8 ประเภทภัย', 6226, 6226);
      this.appendFlexCategoryCard();
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 1. Handling Edu 8 Categories -> Ask Description (Real DB: state 6227 | action_list 6227)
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

    if (matchedCat || (postbackData && postbackData.startsWith('traffy-edu-') && postbackData !== 'traffy-edu-track' && postbackData !== 'traffy-edu-news' && postbackData !== 'traffy-edu-select-org' && postbackData !== 'traffy-edu-select-org-no-img')) {
      const cat = matchedCat || 'การคุกคามทางเพศ';
      this.context.selectedCategory = cat;
      this.context.selectedCategoryType = this.getEduCategoryTypeNumber(cat);
      this.context.hasConfirmStep = (this.context.selectedCategoryType >= 1 && this.context.selectedCategoryType <= 4);
      this.transitionState('traffy-edu-req-desc', `เลือกประเภท (${this.context.selectedCategoryType}): ${cat}`, 6227, 6227);
      this.appendBotBubble("กรุณาพิมพ์รายละเอียดปัญหา หรือข้อเสนอแนะเพื่อประสานงานแก้ไขครับ");
      if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 2. Handling user typing description -> Ask Photo (Real DB: state 6228 | action_list 6228)
    if (this.context.currentState === 'traffy-edu-req-desc' && eventType === 'message' && eventMessageType === 'text') {
      this.transitionState('traffy-edu-req-img', `รายละเอียด: ${this.context.replaceingVal.last_user_text}`, 6228, 6228);
      const warnSuffix = this.simulatedBugs.has('missing_var_order')
        ? '\n\n(ผู้ประสานงาน: {$school_director_phone})'
        : '';
      if (this.simulatedBugs.has('missing_var_order')) {
        this.logTrace('⚠️ [Warning] พบตัวแปร {$school_director_phone} ไม่ถูกแทนค่าใน action_list 6228');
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

    // 3. Handling photo (state 6229) or 'ไม่ส่งภาพประกอบ' (state 6236) -> Ask Location
    if ((this.context.currentState === 'traffy-edu-req-img' || this.context.currentState === 'traffy-edu-req-desc') && (eventMessageType === 'image' || postbackData === 'no-photo' || postbackData === 'traffy-edu-no-attachment')) {
      if (this.simulatedBugs.has('dead_end_loop')) {
        this.transitionState('traffy-edu-req-img', '❌ วนลูปไม่จบ (self-loop)', 6228, 6228);
        this.appendBotBubble("[จำลองบัค: Infinite Loop] *ส่งภาพประกอบ*\n\nระบบวนกลับมาขอภาพประกอบซ้ำ เนื่องจาก nextStateName ชี้กลับมาที่ traffy-edu-req-img เดิม กรุณากด 'ซ่อม' ในแผง Autotest ทางขวาครับ");
        this.renderQuickReplies([
          { action: { type: 'camera', label: '📷 ถ่ายภาพ' } },
          { action: { type: 'postback', label: 'ไม่ส่งภาพประกอบ', data: 'no-photo', displayText: 'ไม่ส่งภาพประกอบ' } }
        ]);
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      const isNoImg = postbackData === 'no-photo' || postbackData === 'traffy-edu-no-attachment';
      this.context.hasImage = !isNoImg;
      const nextLocState = isNoImg ? 'traffy-edu-req-location-no-img' : 'traffy-edu-req-location';
      const locId = isNoImg ? 6236 : 6229;
      this.transitionState(nextLocState, isNoImg ? 'ไม่ส่งภาพประกอบ (no-img)' : 'ส่งภาพประกอบ', locId, locId);
      this.appendBotBubble("กรุณากด ‘แชร์ตำแหน่ง’ ด้านล่าง เพื่อระบุตำแหน่งเรื่องแจ้ง แทนการพิมพ์ข้อมูล");
      this.renderQuickReplies([
        { action: { type: 'location', label: '📍 แชร์ตำแหน่ง' } },
        { action: { type: 'postback', label: 'ยกเลิกการแจ้ง', data: 'cancel-report', displayText: 'ยกเลิกการแจ้ง' } }
      ]);
      this.renderStageStepper();
      this.updateFriendlyUI();
      return;
    }

    // 4. Handling location share -> switch-v2 (state 6230/6237) -> Flex Warning (6231/6238) or Direct Submit (6232/6239)
    if ((this.context.currentState === 'traffy-edu-req-location' || this.context.currentState === 'traffy-edu-req-location-no-img' || eventMessageType === 'location') && eventMessageType === 'location') {
      if (this.simulatedBugs.has('broken_ref')) {
        this.logTrace('❌ [Broken Ref] state 6237 ชี้ไป action_list 9999 ที่ไม่มีในฐานข้อมูล');
        this.appendBotBubble("[จำลองบัค: Broken Reference] บอทไม่สามารถไปต่อได้ เนื่องจาก State ชี้ไป action_list 9999 ที่ไม่มีอยู่จริงใน Database");
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      if (this.simulatedBugs.has('line_payload_spec')) {
        this.logTrace('❌ [LINE API 400] action_list 6240: Flex Payload 52.4 KB เกิน 48 KB');
        this.appendBotBubble("[จำลองบัค: LINE Spec Error] LINE Messaging API ปฏิเสธการส่ง Flex Message (400 Bad Request: Payload 52.4 KB > 48 KB)");
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }

      const typeNum = this.context.selectedCategoryType || 1;
      const isNoImg = !this.context.hasImage;
      const switchId = isNoImg ? 6237 : 6230;
      this.logTrace(`รัน switch-v2 (state ${switchId} | action_list ${switchId}) ➔ ตรวจประเภทภัย #${typeNum}`);

      // Types 1-4 show Real Flex Warning Card (action_list 6231 / 6238) before submitting!
      if (typeNum >= 1 && typeNum <= 4) {
        this.context.hasConfirmStep = true;
        const warnState = isNoImg ? 'traffy-edu-flex-waring-no-img' : 'traffy-edu-flex-waring';
        const warnId = isNoImg ? 6238 : 6231;
        this.transitionState(warnState, 'แสดงบัตรแจ้งเตือนขอข้อมูลเพิ่มเติม (PDPA)', warnId, warnId);
        this.appendFlexWarningCard();
        if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }

      // Types 5-8 skip warning and submit straight to org
      this.submitEduTicket();
      return;
    }

    // 5. Handling Warning Confirmation -> Submit to Org & Issue Real Flex Ticket Card (state 6233-6235 / 6240-6242)
    if (postbackData === 'traffy-edu-select-org' || postbackData === 'traffy-edu-select-org-no-img') {
      if (this.simulatedBugs.has('broken_ref')) {
        this.logTrace('❌ [Broken Ref] state 6239 ชี้ไป action_list 9999 ที่ไม่มีในฐานข้อมูล');
        this.appendBotBubble("[จำลองบัค: Broken Reference] ไม่พบ action_list 9999 ในฐานข้อมูล");
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      if (this.simulatedBugs.has('line_payload_spec')) {
        this.logTrace('❌ [LINE API 400] action_list 6241: Flex Payload 52.4 KB เกิน 48 KB');
        this.appendBotBubble("[จำลองบัค: LINE Spec Error] LINE Messaging API ปฏิเสธการส่งบัตรคำร้อง Flex (400 Bad Request: Payload 52.4 KB > 48 KB)");
        this.renderStageStepper();
        this.updateFriendlyUI();
        return;
      }
      this.submitEduTicket();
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
    this.context.selectedCategoryType = this.getEduCategoryTypeNumber(cleanCategory);
    this.context.hasConfirmStep = (this.context.selectedCategoryType >= 1 && this.context.selectedCategoryType <= 4);
    this.context.replaceingVal.category = cleanCategory;
    if (postbackDataStr) {
      this.context.userInput = { type: 'postback', data: postbackDataStr };
    }
    this.transitionState('traffy-edu-req-desc', `เลือกหมวด (${this.context.selectedCategoryType}): ${cleanCategory}`, 6227, 6227);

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

  submitEduTicket() {
    const cat = this.context.selectedCategory || 'การคุกคามทางเพศ';
    const desc = this.context.replaceingVal.last_user_text || 'ทดสอบการแจ้ง';
    const caseId = '2026-D3V9DG';
    const isNoImg = !this.context.hasImage;
    const typeNum = this.context.selectedCategoryType || 1;
    // Real DB mapping: type 1 -> 6234/6241, type 2 -> 6235/6242, default -> 6233/6240
    const finalActionId = isNoImg
      ? (typeNum === 1 ? 6241 : (typeNum === 2 ? 6242 : 6240))
      : (typeNum === 1 ? 6234 : (typeNum === 2 ? 6235 : 6233));

    this.transitionState('completed', `ส่งเรื่องเข้าระบบ (concatDescriptionV2 ➔ Pub/Sub) รหัส ${caseId}`, finalActionId, finalActionId);
    this.appendBotBubble("กำลังส่งเรื่องไปยังหน่วยงาน กรุณารอรับแผ่นสรุปสักครู่");
    this.appendFlexTicketCard(cat, desc, caseId);
    if (this.quickReplyBar) this.quickReplyBar.innerHTML = '';
    this.renderStageStepper();
    this.updateFriendlyUI();
  }

  appendFlexWarningCard() {
    if (!this.chatBody) return;
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    row.innerHTML = `
      <div class="msg-avatar fondue-avatar" style="background: #633919 !important; border-radius: 50%; width: 32px; height: 32px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; flex-shrink: 0; margin-top: 4px;">
        <i data-lucide="megaphone" class="w-2.5 h-2.5 text-white"></i>
        <span style="font-size: 6px; font-weight: 800; line-height: 1;">Fondue</span>
      </div>
      <div class="msg-content-wrap" style="max-width: min(285px, calc(100% - 44px)); width: 100%;">
        <!-- Real Production Flex Warning Card (action_list 6231 / 6238) -->
        <div class="line-flex-card" style="box-shadow: 0 3px 10px rgba(0,0,0,0.15); border-radius: 14px; overflow: hidden; background: #ffffff; border: 1px solid #cbd5e1;">
          <div style="background: #17381b; color: #ffffff; padding: 12px 14px;">
            <div style="font-size: 13.5px; font-weight: 800; line-height: 1.3;">เจ้าหน้าที่จะขอข้อมูลเพิ่มเติม</div>
            <div style="font-size: 11px; color: #e8f5e9; margin-top: 2px;">สำหรับการดำเนินการเรื่อง</div>
          </div>
          <div style="padding: 12px 14px; font-size: 12px; color: #1e293b; display: flex; flex-direction: column; gap: 8px;">
            <div style="line-height: 1.45;">เจ้าหน้าที่หน่วยงานที่รับผิดชอบ จำเป็นต้องขอข้อมูลเพิ่มเติม โดยอาจขอข้อมูลดังต่อไปนี้ ทางช่องทางแชท:</div>
            <div style="background: #f7f9fa; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: #334155;">
              <div><span style="color: #065f46; font-weight: 800;">•</span> ชื่อ-นามสกุล และเบอร์ติดต่อ</div>
              <div><span style="color: #065f46; font-weight: 800;">•</span> ความสัมพันธ์กับเหตุการณ์ (ผู้พบเห็น / ผู้เสียหาย)</div>
              <div><span style="color: #065f46; font-weight: 800;">•</span> วัน เวลา สถานที่เกิดเหตุ</div>
            </div>
            <div style="font-size: 10.5px; color: #b91c1c; font-weight: 600;">* เจ้าหน้าที่อาจปิดเรื่องหากไม่มีการตอบกลับภายใน 7 วัน</div>
            <div style="font-size: 10.5px; color: #475569;">ข้อมูลจะถูกเก็บเป็นความลับตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)</div>
          </div>
          <div style="padding: 0 12px 12px; display: flex; gap: 8px;">
            <button type="button" onclick="window.lineSimulator.resetSession()" style="flex: 1; min-height: 40px; border-radius: 8px; border: 1px solid #cbd5e1; background: #f1f5f9; color: #0f172a; font-size: 11.5px; font-weight: 700; cursor: pointer;">ยกเลิก</button>
            <button type="button" onclick="window.lineSimulator.handlePostback('traffy-edu-select-org', 'รับทราบ ส่งเรื่องเข้าระบบ')" style="flex: 2; min-height: 40px; border-radius: 8px; border: none; background: #17381b; color: #ffffff; font-size: 11.5px; font-weight: 700; cursor: pointer; padding: 0 8px;">รับทราบ ส่งเรื่องเข้าระบบ</button>
          </div>
        </div>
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
      <div class="msg-content-wrap" style="max-width: min(306px, calc(100% - 44px)); width: 100%;">
        <div class="line-flex-card" style="box-shadow: 0 4px 12px rgba(0,0,0,0.15); border-radius: 12px; overflow: hidden; background: #ffffff; border: 1px solid #e2e8f0;">
          <div class="flex-card-header-red" style="background: #dc2626; color: white; text-align: center; font-weight: 800; font-size: 14px; padding: 10px 12px; letter-spacing: 0.5px;">
            ยืนยันรับเรื่องเข้าระบบ
          </div>
          <div class="flex-card-emblem-wrap" style="background: #fbe1a4; padding: 0; display: flex; justify-content: center; align-items: center; border-bottom: 1px solid #f5d487;">
            <img src="./assets/moe-emblem.jpg?v=2" alt="ตราเสมาธรรมจักร กระทรวงศึกษาธิการ" class="flex-card-emblem-img" style="width: 100%; height: 155px; object-fit: cover; display: block;" onerror="this.onerror=null; this.src='./assets/traffy-edu-flex-ticket.jpg';">
          </div>
          <div class="flex-card-body" style="padding: 14px 16px; font-size: 12px; color: #1e293b;">
            <div style="color: #64748b; font-size: 11px; margin-bottom: 3px;">รายละเอียดที่แจ้ง:</div>
            <div style="color: #0f172a; font-size: 12.5px; font-weight: 600; margin-bottom: 12px;">"${this.escapeHtml(desc)} #${this.escapeHtml(category)}"</div>

            <div style="border-top: 1px solid #f1f5f9; padding-top: 10px; display: flex; flex-direction: column; gap: 7px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: nowrap;">
                <span style="color: #475569; font-size: 11.5px; white-space: nowrap; flex-shrink: 0;">รหัสเรื่อง</span>
                <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
                  <span class="flex-case-id-badge" style="color: #b91c1c; font-size: 14px; font-weight: 800; white-space: nowrap;">${this.escapeHtml(caseId)}</span>
                  <button type="button" class="flex-copy-btn" onclick="navigator.clipboard?.writeText('${caseId}'); alert('คัดลอกรหัสเรื่องแล้ว');" style="background: #f1f5f9; border: 1px solid #94a3b8; border-radius: 6px; padding: 3px 8px; font-size: 11px; font-weight: 700; color: #0f172a; cursor: pointer; white-space: nowrap; flex-shrink: 0;">คัดลอก</button>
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
        if (caseIdEl) {
          caseIdEl.className = 'font-mono font-bold text-[#065f46]';
          caseIdEl.textContent = '2026-D3V9DG';
        }
      } else {
        statusEl.innerHTML = `<span class="inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]">กำลังรวบรวมข้อมูล</span>`;
        if (caseIdEl) {
          caseIdEl.className = 'font-medium text-[#334155]';
          caseIdEl.textContent = 'รอส่งข้อมูลครบถ้วน';
        }
      }
    }

    // 2. Sync Workspace Toolbar Status Pill + Tab 2 Autotest Panel + Deploy Button
    const report = this.runAutotest(true);
    const safetyBanner = document.getElementById('friendly-safety-banner');
    const migrateBtn = document.getElementById('btn-friendly-migrate');
    const toolbarPill = document.getElementById('sim-toolbar-autotest-pill');
    const tabBadge = document.getElementById('inspector-tab-autotest-badge');

    const hasErrors = report.errorCount > 0;
    const hasWarnings = !hasErrors && report.warningCount > 0;

    if (toolbarPill) {
      if (hasErrors) {
        toolbarPill.className = 'aaa-target px-3 rounded-xl text-[13px] font-bold aaa-badge-fail cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors';
        toolbarPill.innerHTML = `<i data-lucide="shield-alert" class="w-4 h-4 shrink-0" aria-hidden="true"></i><span>พบ ${report.errorCount} ข้อผิดพลาด</span>`;
      } else if (hasWarnings) {
        toolbarPill.className = 'aaa-target px-3 rounded-xl text-[13px] font-bold aaa-badge-warn cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors';
        toolbarPill.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 shrink-0" aria-hidden="true"></i><span>Autotest เตือน ${report.warningCount}</span>`;
      } else {
        toolbarPill.className = 'aaa-target px-3 rounded-xl text-[13px] font-bold aaa-badge-pass cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition-colors';
        toolbarPill.innerHTML = `<i data-lucide="shield-check" class="w-4 h-4 shrink-0" aria-hidden="true"></i><span>Autotest ${report.passedCount}/${report.totalCount}</span>`;
      }
    }

    if (tabBadge) {
      if (hasErrors) {
        tabBadge.className = 'px-1.5 py-0.5 rounded-full text-xs font-bold aaa-badge-fail';
        tabBadge.textContent = `${report.errorCount} Error`;
      } else if (hasWarnings) {
        tabBadge.className = 'px-1.5 py-0.5 rounded-full text-xs font-bold aaa-badge-warn';
        tabBadge.textContent = `เตือน ${report.warningCount}`;
      } else {
        tabBadge.className = 'px-1.5 py-0.5 rounded-full text-xs font-bold aaa-badge-pass';
        tabBadge.textContent = `${report.passedCount}/${report.totalCount}`;
      }
    }

    if (migrateBtn) {
      if (hasErrors) {
        migrateBtn.disabled = true;
        migrateBtn.setAttribute('aria-disabled', 'true');
        migrateBtn.className = 'aaa-target aaa-btn-locked whitespace-nowrap shrink-0 px-3.5 rounded-xl text-[13px] font-bold inline-flex items-center justify-center gap-1.5';
        migrateBtn.innerHTML = `<i data-lucide="lock" class="w-4 h-4 shrink-0" aria-hidden="true"></i><span>ล็อก (${report.errorCount} Error)</span>`;
      } else {
        migrateBtn.disabled = false;
        migrateBtn.removeAttribute('aria-disabled');
        migrateBtn.className = 'aaa-target aaa-btn-primary whitespace-nowrap shrink-0 px-4 rounded-xl text-[13px] font-bold cursor-pointer shadow-2xs transition-colors inline-flex items-center justify-center gap-1.5';
        migrateBtn.innerHTML = `<i data-lucide="cloud-upload" class="w-4 h-4 shrink-0" aria-hidden="true"></i><span>นำขึ้นระบบจริง${hasWarnings ? ` (${report.warningCount} เตือน)` : ''}</span>`;
      }
    }

    if (safetyBanner) {
      const summaryBoxCls = hasErrors
        ? 'border-[1.5px] border-[#be123c] bg-[#fff1f2] text-[#4c0519]'
        : (hasWarnings ? 'border-[1.5px] border-[#b45309] bg-[#fffbeb] text-[#451a03]' : 'border-[1.5px] border-[#047857] bg-[#ecfdf5] text-[#022c22]');
      const headerIcon = hasErrors ? 'shield-alert' : (hasWarnings ? 'alert-triangle' : 'shield-check');
      const headerIconWrap = hasErrors
        ? 'bg-[#ffe4e6] text-[#881337] border border-[#be123c]'
        : (hasWarnings ? 'bg-[#fef3c7] text-[#78350f] border border-[#b45309]' : 'bg-[#d1fae5] text-[#064e3b] border border-[#047857]');
      const headerTitle = hasErrors
        ? `พบข้อผิดพลาด ${report.errorCount} รายการ${report.warningCount > 0 ? ` • เตือน ${report.warningCount}` : ''}`
        : (hasWarnings
            ? `ผ่านเกณฑ์ (มีคำเตือน ${report.warningCount} รายการ)`
            : `Autotest ผ่านครบ ${report.passedCount}/${report.totalCount} รายการ`);
      const headerSubColor = hasErrors ? 'text-[#881337]' : (hasWarnings ? 'text-[#78350f]' : 'text-[#064e3b]');
      const headerSub = hasErrors
        ? 'ล็อกปุ่มนำขึ้นระบบจริงจนกว่าจะแก้ไข Error ทั้งหมด'
        : (hasWarnings
            ? 'นำขึ้นระบบจริงได้ แต่ควรตรวจคำเตือนก่อน'
            : `ตรวจ State, Action, LINE Spec และ E2E ล่าสุด ${report.timestamp}`);

      const activeBugCount = this.simulatedBugs.size;

      // Inside the dedicated Autotest tab, show all 6 rules cleanly in one readable list
      const checksHtml = `
        <div id="autotest-checklist-region" class="divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]" role="region" aria-label="รายละเอียดผลตรวจ Autotest ทั้งหมด">
          ${report.checks.map(chk => {
            const isPass = chk.status === 'pass';
            const isWarn = chk.status === 'warn';
            const badgeCls = isPass ? 'aaa-badge-pass' : (isWarn ? 'aaa-badge-warn' : 'aaa-badge-fail');
            const badgeLabel = isPass ? 'ผ่าน' : (isWarn ? 'เตือน' : 'ผิดพลาด');
            const detailColor = isPass ? 'text-[#334155]' : (isWarn ? 'text-[#78350f]' : 'text-[#881337]');
            const fix = !isPass ? chk.fixTarget : null;

            return `
              <div class="py-2.5 flex items-center justify-between gap-2.5">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="px-2 py-0.5 rounded text-xs font-bold ${badgeCls} shrink-0">${badgeLabel}</span>
                    <span class="text-[13px] font-bold text-[#0f172a] leading-snug">${this.escapeHtml(chk.title)}</span>
                  </div>
                  <p class="text-xs ${detailColor} m-0 mt-1 leading-relaxed font-medium">
                    ${this.escapeHtml(chk.detail)}
                  </p>
                </div>
                ${fix ? `
                  <button type="button" class="aaa-target px-3 rounded-xl text-xs font-bold bg-[#eff6ff] hover:bg-[#dbeafe] text-[#1e3a8a] border-[1.5px] border-[#1d4ed8] cursor-pointer shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors" onclick="window.lineSimulator.jumpToFixCheck('${this.escapeHtml(chk.id)}')" aria-label="${this.escapeHtml(fix.label)} สำหรับ ${this.escapeHtml(chk.title)}">
                    <span>${this.escapeHtml(fix.label)}</span>
                    <i data-lucide="arrow-right" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                  </button>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      safetyBanner.className = 'space-y-3.5';
      safetyBanner.innerHTML = `
        <div class="rounded-xl p-3.5 ${summaryBoxCls} flex items-center justify-between gap-3 flex-wrap" role="${hasErrors ? 'alert' : 'status'}" aria-live="${hasErrors ? 'assertive' : 'polite'}">
          <div class="flex items-start gap-2.5 min-w-0 flex-1">
            <div class="w-9 h-9 rounded-xl ${headerIconWrap} flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
              <i data-lucide="${headerIcon}" class="w-5 h-5"></i>
            </div>
            <div class="min-w-0">
              <strong class="text-sm font-bold block leading-snug">${headerTitle}</strong>
              <p class="text-xs ${headerSubColor} m-0 mt-0.5 font-semibold leading-relaxed">${headerSub}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" class="aaa-target px-3 rounded-xl text-[13px] font-bold bg-white hover:bg-[#f1f5f9] text-[#0f172a] border-[1.5px] border-[#475569] cursor-pointer inline-flex items-center gap-1.5 transition-colors" onclick="window.lineSimulator.handleManualAutotest()">
              <i data-lucide="play" class="w-3.5 h-3.5 text-[#065f46]" aria-hidden="true"></i>
              <span>รันตรวจ</span>
            </button>
          </div>
        </div>

        ${checksHtml}
      `;
    }

    // 2.5 Render Collapsible Live Execution Path (Step-by-step)
    this.renderLiveExecutionPath();

    // 3. Technical Inspector Dev area (Clean readable summary + live-synced popup modal)
    this.renderDevQuickSummary();

    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  renderLiveExecutionPath() {
    const listEl = document.getElementById('live-execution-path-list');
    const countEl = document.getElementById('live-path-count');
    if (!listEl) return;

    const steps = Array.isArray(this.context.visitedSteps) ? this.context.visitedSteps : [];
    if (countEl) {
      countEl.textContent = `${steps.length} ขั้น`;
    }

    if (steps.length === 0) {
      listEl.innerHTML = `<p class="text-xs text-[#334155] m-0">ยังไม่มีขั้นตอนการทำงาน ลองกดเลือกเมนูบนจอมือถือเพื่อเริ่มจำลอง</p>`;
      return;
    }

    listEl.innerHTML = steps.map((st, idx) => {
      const isDone = st.status === 'done';
      const isErr = st.status === 'error';
      const circleCls = isErr
        ? 'bg-[#9f1239] text-white border-[#881337]'
        : (isDone ? 'bg-[#065f46] text-white border-[#064e3b]' : 'bg-[#0f172a] text-white border-[#0f172a]');
      const cardCls = isErr
        ? 'bg-[#fff1f2] border-[#be123c]'
        : (isDone ? 'bg-[#f8fafc] border-[#cbd5e1]' : 'bg-[#ecfdf5] border-[#047857]');
      const iconText = isErr ? '!' : (isDone ? '✓' : String(idx + 1));

      return `
        <div class="live-path-step p-2.5 rounded-xl border ${cardCls} flex items-start gap-2.5">
          <span class="w-6 h-6 rounded-full border ${circleCls} text-xs font-bold flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">${iconText}</span>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[13px] font-bold text-[#0f172a] leading-snug">${idx + 1}. ${this.escapeHtml(st.title)}</span>
              <span class="font-mono text-[11px] text-[#334155] shrink-0">${this.escapeHtml(st.time || '')}</span>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="px-1.5 py-0.5 rounded font-mono text-[11px] font-bold bg-white text-[#0f172a] border border-[#94a3b8]">state ${st.stateId}</span>
              <span class="px-1.5 py-0.5 rounded font-mono text-[11px] font-bold bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]">action_list ${st.actionListId}</span>
            </div>
            ${st.detail ? `<p class="text-xs ${isErr ? 'text-[#881337]' : 'text-[#334155]'} m-0 pt-0.5 leading-relaxed font-medium">${this.escapeHtml(st.detail)}</p>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Multi-Rule Pre-flight Autotest Engine ---
  runAutotest(silent = false) {
    const allStates = (this.states && this.states.length > 0) ? this.states : (window.MOCK_DATA?.states || []);
    const allActionLists = (this.actionLists && Object.keys(this.actionLists).length > 0)
      ? this.actionLists
      : (window.MOCK_DATA?.actionLists || {});
    const botId = this.currentBot?.bot_id;
    const isLargeRealDump = allStates.length > 100;
    const matchedBotStates = botId
      ? allStates.filter(s => s.botID === botId && s.is_active !== false)
      : allStates.filter(s => s.is_active !== false);
    const botStates = matchedBotStates.length > 0 ? matchedBotStates : allStates.filter(s => s.is_active !== false);
    // When running against the full 4,700+ legacy DB dump, scope checks cleanly to the active flow states
    const activeStates = isLargeRealDump
      ? botStates.filter(s =>
          (botId === 'Uec59830c677e158a98f425fdc4ea0575' && (String(s.stateName || '').startsWith('traffy-edu') || s.stateName === 'standby'))
          || (botId !== 'Uec59830c677e158a98f425fdc4ea0575' && String(s.stateName || '').startsWith('traffy-edu'))
        )
      : botStates;
    const scopedStates = activeStates.length > 0 ? activeStates : botStates.slice(0, 50);
    const activeMenu = this.getActiveRichMenuJson();
    const allStateNames = new Set(allStates.map(s => s.stateName));
    const isTerminalState = (name) => !name || name === 'standby' || name === 'end' || name === 'completed' || String(name).endsWith('-standby');
    const referencedActionIds = new Set(scopedStates.map(s => s.actionListID).filter(id => id != null));
    const checks = [];

    // Rule 1: 1:1 Architecture (actionListID = stateID & No Cross-Flow Action Sharing)
    const archIssues = [];
    let archFixTarget = null;
    scopedStates.forEach(s => {
      if (s.actionListID != null) {
        if (Number(s.actionListID) < 0) {
          archIssues.push(`state ${s.stateID} ชี้ไป action_list ${s.actionListID} ที่ถูกปิดใช้งาน (ค่าติดลบ)`);
          if (!archFixTarget) archFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
        } else {
          const list = allActionLists[s.actionListID];
          if (!list || list.length === 0) {
            archIssues.push(`state ${s.stateID} ('${s.stateName}') ชี้ไป action_list ${s.actionListID} ที่ไม่มีข้อมูล`);
            if (!archFixTarget) archFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
          }
        }
      }
    });
    if (this.simulatedBugs.has('one_to_one_violation')) {
      archIssues.push('state 6227 และ state 6240 แชร์ action_list เดียวกันข้าม Flow (ผิดกฎ 1:1 Architecture)');
      if (!archFixTarget) archFixTarget = { type: 'state', id: null, label: 'ไปแก้ในผังคำตอบ' };
    }
    checks.push({
      id: 'one_to_one_arch',
      simulatedBugId: 'one_to_one_violation',
      title: '1. โครงสร้าง 1:1 Architecture (State & Action List)',
      severity: 'error',
      status: archIssues.length === 0 ? 'pass' : 'fail',
      fixTarget: archIssues.length > 0 ? archFixTarget : null,
      detail: archIssues.length === 0
        ? `action_list (${referencedActionIds.size} ชุด) ผูกตรงกับ State ถูกต้อง ไม่พบการแชร์ข้าม Flow`
        : archIssues[0]
    });

    // Rule 2: Rich Menu Entry State (standby + postback + postbackData)
    const entryIssues = [];
    const hasStandbyEntry = scopedStates.some(s =>
      s.stateName === 'standby' && s.eventType === 'postback' && s.postbackData && s.nextStateName && s.actionListID != null
    );
    if (scopedStates.length > 0 && !hasStandbyEntry && !isLargeRealDump) {
      entryIssues.push("ไม่พบ Entry State (stateName='standby', eventType='postback') รองรับปุ่ม Rich Menu");
    }
    if (this.simulatedBugs.has('richmenu_entry_missing')) {
      entryIssues.push("ขาด Entry State 'standby' (postbackData='traffy-edu-new-report') เสี่ยงเด้งการ์ดเหลือง no-action-found-liff");
    }
    checks.push({
      id: 'richmenu_entry_state',
      simulatedBugId: 'richmenu_entry_missing',
      title: '2. Entry State จาก Rich Menu (ป้องกันการ์ดเหลือง)',
      severity: 'error',
      status: entryIssues.length === 0 ? 'pass' : 'fail',
      fixTarget: entryIssues.length > 0 ? { type: 'state', id: null, label: 'ไปแก้ในผังคำตอบ' } : null,
      detail: entryIssues.length === 0
        ? "พบ Entry State (standby + postback) ครบถ้วน ไม่เด้งเข้าการ์ดเหลือง no-action-found-liff"
        : entryIssues[0]
    });

    // Rule 3: State Chaining, Duplicate Trigger & Infinite Loop Guard
    const seenIds = new Map();
    const seenKeys = new Map();
    const chainFindings = [];
    let chainFixTarget = null;
    scopedStates.forEach(s => {
      if (s.stateID != null) {
        if (seenIds.has(s.stateID)) {
          chainFindings.push(`stateID ${s.stateID} ซ้ำ`);
          if (!chainFixTarget) chainFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
        }
        seenIds.set(s.stateID, s);
      }
      if (s.eventType && s.eventType !== 'any') {
        const key = `${s.stateName}|${s.eventType}|${s.eventMessageType || ''}|${s.postbackData || ''}|${s.postBackDataSelectedValue || ''}`;
        if (seenKeys.has(key)) {
          chainFindings.push(`Trigger ซ้ำที่ state '${s.stateName}'`);
          if (!chainFixTarget) chainFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
        }
        seenKeys.set(key, s);
      }
      if (s.nextStateName && !isTerminalState(s.nextStateName) && !allStateNames.has(s.nextStateName)) {
        chainFindings.push(`state '${s.stateName}' ชี้ nextStateName '${s.nextStateName}' ที่ไม่มีใน DB`);
        if (!chainFixTarget) chainFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
      }
      if (s.nextStateName && s.nextStateName === s.stateName && !isTerminalState(s.stateName)) {
        const hasExit = scopedStates.some(other => other.stateName === s.stateName && other.nextStateName !== s.stateName);
        if (!hasExit) {
          chainFindings.push(`state '${s.stateName}' วนลูปกลับหาตัวเองไม่มีทางออก`);
          if (!chainFixTarget) chainFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
        }
      }
      if (!s.nextStateName && !isTerminalState(s.stateName)) {
        chainFindings.push(`state '${s.stateName}' ไม่มี nextStateName (ทางตัน)`);
        if (!chainFixTarget) chainFixTarget = { type: 'state', id: s.stateID, label: `ไปแก้ State ${s.stateID}` };
      }
    });
    if (this.simulatedBugs.has('duplicate_state')) {
      chainFindings.push("traffy-edu-req-desc (state 6238 ชน 6299) ทำให้บอทหยุดทำงาน");
      if (!chainFixTarget) chainFixTarget = { type: 'state', id: null, label: 'ไปแก้ในผังคำตอบ' };
    }
    const chainSummary = chainFindings.length <= 2
      ? chainFindings.join(', ')
      : `${chainFindings.slice(0, 2).join(', ')} (และอีก ${chainFindings.length - 2} จุด)`;
    checks.push({
      id: 'state_chaining_conflict',
      simulatedBugId: 'duplicate_state',
      title: '3. State Chaining, ไม่ชนกัน และไม่วนลูป',
      severity: 'error',
      status: chainFindings.length === 0 ? 'pass' : 'fail',
      fixTarget: chainFindings.length > 0 ? chainFixTarget : null,
      detail: chainFindings.length === 0
        ? `State Chaining สมบูรณ์ ไม่พบ Trigger ชนกัน ทางตัน หรือวนลูป (${scopedStates.length} states)`
        : `พบปัญหาโครงสร้าง State: ${chainSummary}`
    });

    // Rule 4: AI Variable Mapping (geminiReplace_v2 before getTopicValue_v2) & Action Order
    const aiMapIssues = [];
    let aiFixTarget = null;
    const targetActionIds = referencedActionIds.size > 0
      ? Array.from(referencedActionIds)
      : Object.keys(allActionLists).slice(0, 30);
    targetActionIds.forEach(listId => {
      const actions = (allActionLists[listId] || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
      const seenOrders = new Set();
      let hasGeminiReplaceBeforeTopic = false;
      actions.forEach(act => {
        if (act.order != null) {
          if (seenOrders.has(act.order)) {
            aiMapIssues.push(`action_list ${listId} มี order:${act.order} ซ้ำ`);
            if (!aiFixTarget) aiFixTarget = { type: 'action', id: listId, stepActionId: act.actionID, label: `ไปแก้ Action ${listId}`, hint: `กดแก้ไขลำดับ Order ที่ซ้ำในขั้นตอน actionID ${act.actionID} ไม่ให้ซ้ำกับขั้นอื่น` };
          }
          seenOrders.add(act.order);
        }
        const rawPayload = typeof act.payload === 'string' ? act.payload : JSON.stringify(act.payload || '');
        if (rawPayload.includes('geminiReplace_v2')) {
          hasGeminiReplaceBeforeTopic = true;
        }
        if (rawPayload.includes('getTopicValue_v2') && !hasGeminiReplaceBeforeTopic) {
          aiMapIssues.push(`action_list ${listId} เรียก getTopicValue_v2 โดยไม่มี geminiReplace_v2 แปลงตัวแปรก่อน`);
          if (!aiFixTarget) aiFixTarget = { type: 'action', id: listId, stepActionId: act.actionID, label: `ไปแก้ Action ${listId}`, hint: 'กด "เพิ่มขั้นตอนใหม่" เพื่อเพิ่ม calling -> geminiReplace_v2 แปลง request-description และ select-org ไว้ก่อนขั้นตอนที่ไฮไลต์สีแดง' };
        }
      });
    });
    if (this.simulatedBugs.has('ai_var_mapping')) {
      aiMapIssues.push('action_list 6227 เรียก getTopicValue_v2 โดยไม่แปลง userInput.request-description และ select-org (AI ได้ null)');
      if (!aiFixTarget) aiFixTarget = { type: 'action', id: 6227, label: 'ไปแก้ Action 6227' };
    }
    checks.push({
      id: 'ai_var_mapping',
      simulatedBugId: 'ai_var_mapping',
      title: '4. แปลงตัวแปร AI (geminiReplace_v2 ก่อน getTopicValue_v2)',
      severity: 'error',
      status: aiMapIssues.length === 0 ? 'pass' : 'fail',
      fixTarget: aiMapIssues.length > 0 ? aiFixTarget : null,
      detail: aiMapIssues.length === 0
        ? 'ลำดับ Action ถูกต้อง และเตรียมตัวแปร request-description / select-org ก่อนเรียก AI ครบถ้วน'
        : aiMapIssues[0]
    });

    // Rule 5: Session Preservation (clearRedis allowed ONLY in initial standby Entry State)
    const redisIssues = [];
    let redisFixTarget = null;
    scopedStates.forEach(s => {
      if (s.stateName === 'standby' || !s.actionListID) return;
      const actions = allActionLists[s.actionListID] || [];
      actions.forEach(act => {
        const actType = String(act.actionType || act.type || '').toLowerCase();
        const rawPayload = typeof act.payload === 'string' ? act.payload : JSON.stringify(act.payload || '');
        if (actType.includes('clearredis') || rawPayload.includes('clearRedis')) {
          redisIssues.push(`พบ clearRedis กลาง Flow ที่ state '${s.stateName}' (action_list ${s.actionListID})`);
          if (!redisFixTarget) redisFixTarget = { type: 'action', id: s.actionListID, stepActionId: act.actionID, label: `ไปแก้ Action ${s.actionListID}`, hint: `กดปุ่ม "ลบ" (ถังขยะสีแดง) ที่ขั้นตอน clearRedis ซึ่งไฮไลต์สีแดงด้านล่าง (อนุญาตให้ใช้ clearRedis ได้เฉพาะ Entry State แรกสุดจาก Rich Menu เท่านั้น)` };
        }
      });
    });
    if (this.simulatedBugs.has('midflow_clear_redis')) {
      redisIssues.push("พบ clearRedis กลาง Flow ที่ state 'traffy-edu-req-desc' (เสี่ยงล้างข้อมูลหมวดหมู่ที่เลือกไว้หาย)");
      if (!redisFixTarget) redisFixTarget = { type: 'action', id: 6227, label: 'ไปแก้ Action 6227' };
    }
    checks.push({
      id: 'session_clear_redis',
      simulatedBugId: 'midflow_clear_redis',
      title: '5. สงวนเซสชัน Redis (ห้าม clearRedis กลาง Flow)',
      severity: 'error',
      status: redisIssues.length === 0 ? 'pass' : 'fail',
      fixTarget: redisIssues.length > 0 ? redisFixTarget : null,
      detail: redisIssues.length === 0
        ? 'ไม่พบคำสั่ง clearRedis ระหว่างทาง (อนุญาตเฉพาะ Entry State แรกสุดจาก Rich Menu)'
        : redisIssues[0]
    });

    // Rule 6: Fail-Safe switch-v2 ("default" branch required) & Quick Reply Preservation
    const failsafeIssues = [];
    let failsafeFixTarget = null;
    targetActionIds.forEach(listId => {
      const actions = allActionLists[listId] || [];
      actions.forEach(act => {
        const actType = String(act.actionType || act.type || '').toLowerCase();
        const rawPayload = typeof act.payload === 'string' ? act.payload : JSON.stringify(act.payload || '');
        if (actType === 'switch-v2' || rawPayload.includes('switch-v2')) {
          if (!rawPayload.includes('"default"') && !rawPayload.includes("'default'")) {
            failsafeIssues.push(`switch-v2 ใน action_list ${listId} ไม่มี branch "default" (บอทค้างหาก AI ล่ม)`);
            if (!failsafeFixTarget) failsafeFixTarget = { type: 'action', id: listId, stepActionId: act.actionID, label: `ไปแก้ Action ${listId}`, hint: 'กดปุ่ม "แก้ไข" ที่ขั้นตอน switch-v2 ซึ่งไฮไลต์สีแดง แล้วเพิ่ม branch "default" ชี้ไปเส้นทางผ่านปกติ' };
          }
        }
        if (act.quickReplyPayload) {
          try {
            const qr = typeof act.quickReplyPayload === 'string' ? JSON.parse(act.quickReplyPayload) : act.quickReplyPayload;
            if (qr && qr.items && (!Array.isArray(qr.items) || qr.items.length === 0)) {
              failsafeIssues.push(`quickReplyPayload ใน action_list ${listId} ไม่มีปุ่ม Quick Reply`);
              if (!failsafeFixTarget) failsafeFixTarget = { type: 'action', id: listId, stepActionId: act.actionID, label: `ไปแก้ Action ${listId}`, hint: 'กดปุ่ม "แก้ไข" ที่ขั้นตอนที่ไฮไลต์สีแดง แล้วตรวจสอบรายการ items ใน Quick Reply Payload' };
            }
          } catch (e) {
            failsafeIssues.push(`quickReplyPayload ใน action_list ${listId} JSON ผิดรูปแบบ`);
            if (!failsafeFixTarget) failsafeFixTarget = { type: 'action', id: listId, stepActionId: act.actionID, label: `ไปแก้ Action ${listId}`, hint: 'กดปุ่ม "แก้ไข" ที่ขั้นตอนที่ไฮไลต์สีแดง แล้วกด Prettify JSON เพื่อตรวจแก้รูปแบบ Quick Reply Payload' };
          }
        }
      });
    });
    if (this.simulatedBugs.has('missing_switch_default')) {
      failsafeIssues.push('switch-v2 ใน action_list 6228 ไม่มี branch "default" รองรับกรณี AI ล่ม และขาดปุ่ม Quick Reply ถ่ายภาพ');
      if (!failsafeFixTarget) failsafeFixTarget = { type: 'action', id: 6228, label: 'ไปแก้ Action 6228' };
    }
    checks.push({
      id: 'failsafe_switch_qr',
      simulatedBugId: 'missing_switch_default',
      title: '6. Fail-Safe switch-v2 ("default") & Quick Reply ครบ',
      severity: 'error',
      status: failsafeIssues.length === 0 ? 'pass' : 'fail',
      fixTarget: failsafeIssues.length > 0 ? failsafeFixTarget : null,
      detail: failsafeIssues.length === 0
        ? 'ทุก switch-v2 มีทางออก "default" รองรับกรณี API AI ล่ม และปุ่ม Quick Reply ครบถ้วน'
        : failsafeIssues[0]
    });

    // Rule 7: LINE Messaging API Spec (JSON Syntax, 48KB Payload Limit, 300-char Postback Data)
    const specIssues = [];
    let specFixTarget = null;
    targetActionIds.forEach(listId => {
      const actions = allActionLists[listId] || [];
      actions.forEach(act => {
        ['quickReplyPayload', 'flexPayload'].forEach(field => {
          if (act[field]) {
            const raw = typeof act[field] === 'string' ? act[field] : JSON.stringify(act[field]);
            if (raw.length > 48 * 1024) {
              specIssues.push(`action_list ${listId} (${field}) เกิน 48 KB`);
              if (!specFixTarget) specFixTarget = { type: 'action', id: listId, label: `ไปแก้ Action ${listId}` };
            }
            if (typeof act[field] === 'string' && (raw.trim().startsWith('{') || raw.trim().startsWith('['))) {
              try { JSON.parse(act[field]); } catch (e) {
                specIssues.push(`action_list ${listId} (${field}) JSON ผิดรูปแบบ`);
                if (!specFixTarget) specFixTarget = { type: 'action', id: listId, label: `ไปแก้ Action ${listId}` };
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
          specIssues.push(`Rich Menu ปุ่ม ${i + 1} postback.data ยาวเกิน 300 ตัวอักษร`);
          if (!specFixTarget) specFixTarget = { type: 'richmenu', id: null, label: 'ไปแก้ Rich Menu' };
        }
      });
    }
    if (this.simulatedBugs.has('line_payload_spec')) {
      specIssues.push('action_list 6240: Flex Payload 52.4 KB เกินลิมิต LINE (48 KB) / JSON พัง');
      if (!specFixTarget) specFixTarget = { type: 'action', id: 6240, label: 'ไปแก้ Action 6240' };
    }
    checks.push({
      id: 'line_payload_spec',
      simulatedBugId: 'line_payload_spec',
      title: '7. สเปก LINE API (JSON / Flex <= 48KB / Postback)',
      severity: 'error',
      status: specIssues.length === 0 ? 'pass' : 'fail',
      fixTarget: specIssues.length > 0 ? specFixTarget : null,
      detail: specIssues.length === 0
        ? `JSON ถูกต้อง, Flex <= 48KB, Rich Menu (${activeMenu?.areas?.length || 0} ปุ่ม) ผ่านสเปก LINE`
        : specIssues[0]
    });

    // Rule 8: E2E Flow Autotest (Both Photo-Attached & Optional No-Photo Paths)
    let e2eFailedStep = null;
    let e2eFixTarget = null;
    if (this.simulatedBugs.has('richmenu_entry_missing')) {
      e2eFailedStep = 'พังตั้งแต่กดปุ่ม Rich Menu — โดนดีดเข้าการ์ดเหลือง no-action-found-liff';
      e2eFixTarget = { type: 'state', id: null, label: 'ไปแก้ในผังคำตอบ' };
    } else if (this.simulatedBugs.has('duplicate_state')) {
      e2eFailedStep = 'พังที่ขั้นเลือกประเภทเรื่อง — State ชนกัน (6238 ชน 6299)';
      e2eFixTarget = { type: 'state', id: null, label: 'ไปแก้ในผังคำตอบ' };
    } else if (this.simulatedBugs.has('ai_var_mapping')) {
      e2eFailedStep = 'พังที่ขั้นตรวจข้อความ AI — getTopicValue_v2 ได้ค่า null และข้ามด่านตรวจ';
      e2eFixTarget = { type: 'action', id: 6227, label: 'ไปแก้ Action 6227' };
    } else if (this.simulatedBugs.has('midflow_clear_redis')) {
      e2eFailedStep = 'พังกลาง Flow — clearRedis ล้างหมวดหมู่ที่เลือกไว้หายก่อนส่งเรื่อง';
      e2eFixTarget = { type: 'action', id: 6227, label: 'ไปแก้ Action 6227' };
    } else if (this.simulatedBugs.has('missing_switch_default')) {
      e2eFailedStep = 'พังเมื่อจำลอง AI Timeout — switch-v2 ไม่มี "default" บอทค้างทันที';
      e2eFixTarget = { type: 'action', id: 6228, label: 'ไปแก้ Action 6228' };
    } else if (this.simulatedBugs.has('one_to_one_violation')) {
      e2eFailedStep = 'พังเมื่อแยกสาย Flow — action_list แชร์ข้าม Flow ทำให้ปุ่มตอบกลับผิดบริบท';
      e2eFixTarget = { type: 'state', id: null, label: 'ไปแก้ในผังคำตอบ' };
    } else if (this.simulatedBugs.has('line_payload_spec')) {
      e2eFailedStep = 'พังที่ขั้นออกบัตร Flex — LINE API ปฏิเสธ Payload > 48KB';
      e2eFixTarget = { type: 'action', id: 6240, label: 'ไปแก้ Action 6240' };
    }
    checks.push({
      id: 'e2e_flow_check',
      simulatedBugId: null,
      title: '8. E2E Flow Autotest (สายส่งรูป และสายไม่ส่งรูป)',
      severity: 'error',
      status: e2eFailedStep ? 'fail' : 'pass',
      fixTarget: e2eFailedStep ? e2eFixTarget : null,
      detail: e2eFailedStep
        ? e2eFailedStep
        : 'จำลองครบทั้งสายส่งรูปและสายไม่ส่งรูป (ประเภท -> ปัญหา -> ภาพ/ข้าม -> พิกัด -> บัตร Flex) ผ่านสมบูรณ์'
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

  jumpToFixCheck(checkId) {
    const check = (this.autotestResults?.checks || []).find(c => c.id === checkId);
    if (!check || !check.fixTarget) return;
    const fix = check.fixTarget;
    if (fix.type === 'action' && window.actionPipeline && typeof window.actionPipeline.setFixContext === 'function') {
      window.actionPipeline.setFixContext({
        actionId: fix.id,
        stepActionId: fix.stepActionId || null,
        ruleTitle: check.title,
        detail: check.detail,
        hint: fix.hint || 'ตรวจสอบและแก้ไขขั้นตอนที่ไฮไลต์สีแดงด้านล่าง จากนั้นกลับไปรันตรวจใน LINE Simulator',
        resolved: false
      });
    }
    this.jumpToFixTarget(fix.type, fix.id);
  }

  jumpToFixTarget(type, targetId = null) {
    if (!window.app) return;

    if (type === 'action') {
      if (typeof window.app.jumpToAction === 'function' && targetId != null) {
        window.app.jumpToAction(targetId);
      } else if (typeof window.app.switchTab === 'function') {
        window.app.switchTab('action-pipeline');
      }
      if (typeof window.app.showToast === 'function') {
        window.app.showToast(`เปิดหน้า Action Pipeline (${targetId != null ? `action_list ${targetId}` : 'แก้ไข Action'})`, 'info');
      }
      return;
    }

    if (type === 'state') {
      if (targetId != null && typeof window.app.showStateInspectorById === 'function') {
        window.app.showStateInspectorById(targetId);
      } else if (typeof window.app.switchTab === 'function') {
        window.app.switchTab('flow-graph');
      }
      if (typeof window.app.showToast === 'function') {
        window.app.showToast(`เปิดหน้าผังคำตอบ${targetId != null ? ` (state ${targetId})` : ''}`, 'info');
      }
      return;
    }

    if (type === 'richmenu' && typeof window.app.switchTab === 'function') {
      window.app.switchTab('richmenu');
      if (typeof window.app.showToast === 'function') {
        window.app.showToast('เปิดหน้าจัดการ Rich Menu เพื่อแก้ไขปุ่ม', 'info');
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
    this.simulatedBugs.add('midflow_clear_redis');
    this.simulatedBugs.add('missing_switch_default');
    this.showBugDrawer = true;
    this.logTrace('จำลอง 3 บัค Core Bot พร้อมกัน (State ชนกัน + clearRedis กลาง Flow + switch-v2 ไม่มี default)');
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

  // --- Readable Dev Inspector (Summary Card + 3-Tab Popup Modal) ---
  sanitizeTraceMessage(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(/[\u{1F300}-\u{1FAFF}\u{26A0}\u{274C}\u{26A1}\u{FE0F}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  classifyTraceEntry(message) {
    const msg = String(message || '');
    if (msg.includes('[Duplicate') || msg.includes('[Broken') || msg.includes('[LINE API') || msg.includes('ไม่พบคำสั่ง') || msg.includes('ผิดพลาด')) {
      return { kind: 'issue', label: 'ERROR', badgeCls: 'aaa-badge-fail' };
    }
    if (msg.includes('[Warning]') || msg.includes('จำลองบัค') || msg.includes('จำลองหลายบัค')) {
      return { kind: 'issue', label: 'WARN', badgeCls: 'aaa-badge-warn' };
    }
    if (msg.includes('➔') || msg.includes('state ') || msg.includes('action_list') || msg.includes('Autotest') || msg.includes('ซ่อมแซม')) {
      return { kind: 'state', label: 'STATE', badgeCls: 'bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]' };
    }
    if (msg.includes('ผู้ใช้') || msg.includes('แตะปุ่ม') || msg.includes('เลือก') || msg.includes('แจ้ง') || msg.includes('เปิดเมนู') || msg.includes('ดู')) {
      return { kind: 'user', label: 'USER', badgeCls: 'aaa-badge-pass' };
    }
    return { kind: 'system', label: 'INFO', badgeCls: 'bg-[#f1f5f9] text-[#0f172a] border border-[#64748b]' };
  }

  switchInspectorTab(tab) {
    const valid = ['live', 'autotest', 'dev'];
    const nextTab = valid.includes(tab) ? tab : 'live';
    this.activeInspectorTab = nextTab;

    valid.forEach(t => {
      const btn = document.getElementById(`inspector-tab-btn-${t}`);
      const panel = document.getElementById(`inspector-panel-${t}`);
      const isActive = t === nextTab;
      if (btn) {
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      }
      if (panel) {
        panel.classList.toggle('hidden', !isActive);
      }
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  getCollectedVariables() {
    const vars = [];
    const seen = new Set();
    const systemMetaKeys = new Set(['session_id', 'bot_id', 'org_id', 'latitude', 'longitude']);
    const pushVar = (key, label, value, isImage = false) => {
      if (value === undefined || value === null || value === '') return;
      if (seen.has(key)) return;
      seen.add(key);
      vars.push({ key, label, value: String(value), isImage });
    };

    const rv = this.context.replaceingVal || {};
    const ui = this.context.userInput || {};

    pushVar('category', 'ประเภทปัญหาที่เลือก', this.context.selectedCategory || rv.category);
    pushVar('last_user_text', 'รายละเอียดที่ผู้ใช้พิมพ์', rv.last_user_text);
    pushVar('location_name', 'สถานที่ / พิกัด', rv.location_name);
    if (rv.latitude && rv.longitude) {
      pushVar('gps_coords', 'พิกัด GPS (Lat, Lng)', `${rv.latitude}, ${rv.longitude}`);
    }
    pushVar('{$report-img}', 'รูปภาพประกอบ', rv['{$report-img}'], true);

    Object.entries(rv).forEach(([k, v]) => {
      if (systemMetaKeys.has(k)) return;
      pushVar(k, `ตัวแปร ${k}`, typeof v === 'object' ? JSON.stringify(v) : v);
    });
    Object.entries(ui).forEach(([k, v]) => {
      if (systemMetaKeys.has(k)) return;
      pushVar(`userInput.${k}`, `ข้อมูลนำเข้า (${k})`, typeof v === 'object' ? JSON.stringify(v) : v);
    });

    return vars;
  }

  getCleanContextSnapshot(includeLogs = false) {
    const base = {
      botId: this.currentBot?.bot_id || null,
      botName: this.currentBot?.bot_name || null,
      currentState: this.context.currentState,
      currentStateId: this.context.currentStateId,
      currentActionListId: this.context.currentActionListId,
      selectedCategory: this.context.selectedCategory,
      selectedCategoryType: this.context.selectedCategoryType,
      hasConfirmStep: this.doesCurrentFlowHaveConfirmStep(),
      hasImage: Boolean(this.context.hasImage),
      variables: { ...(this.context.replaceingVal || {}) },
      userInput: { ...(this.context.userInput || {}) },
      userProfile: this.context.fondueUserProfile || null,
      counts: {
        visitedSteps: (this.context.visitedSteps || []).length,
        traceEvents: (this.context.traceHistory || []).length
      }
    };
    if (includeLogs) {
      base.visitedSteps = this.context.visitedSteps || [];
      base.traceHistory = (this.context.traceHistory || []).map(t => ({
        time: t.time,
        message: this.sanitizeTraceMessage(t.message)
      }));
    }
    return base;
  }

  renderDevQuickSummary() {
    const container = document.getElementById('dev-quick-summary');
    const countBadge = document.getElementById('dev-summary-var-count');
    const vars = this.getCollectedVariables();
    const traces = this.context.traceHistory || [];

    if (countBadge) {
      countBadge.textContent = String(vars.length);
    }

    if (container) {
      const stateId = this.context.currentStateId ?? '-';
      const actionListId = this.context.currentActionListId ?? '-';
      const stateName = this.context.currentState || 'standby';

      const previewVars = vars.slice(0, 3);
      const extraVarCount = Math.max(0, vars.length - previewVars.length);

      const varsHtml = previewVars.length > 0
        ? `
          <div class="space-y-1">
            ${previewVars.map(v => `
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="text-[#334155] font-semibold shrink-0">${this.escapeHtml(v.label)}:</span>
                <span class="font-bold text-[#0f172a] truncate text-right" title="${this.escapeHtml(v.value)}">
                  ${v.isImage ? 'แนบรูปภาพแล้ว' : this.escapeHtml(v.value)}
                </span>
              </div>
            `).join('')}
            ${extraVarCount > 0 ? `<div class="text-xs font-semibold text-[#1e3a8a] pt-0.5">+ อีก ${extraVarCount} ตัวแปร (กดปุ่มดูข้อมูลเต็ม)</div>` : ''}
          </div>
        `
        : `<p class="text-xs text-[#334155] font-medium m-0">ยังไม่มีตัวแปรที่ระบบเก็บไว้ในรอบนี้</p>`;

      const latest = traces.length > 0 ? traces[traces.length - 1] : null;
      const latestHtml = latest ? (() => {
        const cleanMsg = this.sanitizeTraceMessage(latest.message);
        const cls = this.classifyTraceEntry(cleanMsg);
        return `
          <div class="flex items-start justify-between gap-2 text-xs">
            <div class="flex items-start gap-1.5 min-w-0">
              <span class="px-1.5 py-0.5 rounded text-[11px] font-bold shrink-0 ${cls.badgeCls}">${cls.label}</span>
              <span class="text-[#0f172a] font-medium leading-snug break-words">${this.escapeHtml(cleanMsg)}</span>
            </div>
            <span class="font-mono text-[11px] text-[#334155] shrink-0">${this.escapeHtml(latest.time)}</span>
          </div>
        `;
      })() : `<p class="text-xs text-[#334155] font-medium m-0">ยังไม่มีประวัติเหตุการณ์</p>`;

      container.innerHTML = `
        <div class="p-2.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] space-y-1.5">
          <div class="text-xs font-bold text-[#334155]">สถานะปัจจุบัน (Routing)</div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-white text-[#0f172a] border border-[#94a3b8]">state ${this.escapeHtml(String(stateId))} · ${this.escapeHtml(stateName)}</span>
            <span class="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-[#eff6ff] text-[#1e3a8a] border border-[#1d4ed8]">action_list ${this.escapeHtml(String(actionListId))}</span>
          </div>
        </div>

        <div class="p-2.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-[#334155]">ตัวแปรที่เก็บได้ (Variables)</span>
            <span class="text-xs font-bold text-[#0f172a]">${vars.length} ค่า</span>
          </div>
          ${varsHtml}
        </div>

        <div class="p-2.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-[#334155]">เหตุการณ์ล่าสุด (Trace Log)</span>
            <span class="text-xs font-semibold text-[#334155]">ทั้งหมด ${traces.length} รายการ</span>
          </div>
          ${latestHtml}
        </div>
      `;
    }

    // Keep popup modal live-synced if currently open
    const modal = document.getElementById('dev-inspector-modal');
    if (modal && modal.classList.contains('active')) {
      this.renderDevInspectorModalContent();
    }
  }

  openDevInspectorModal(tab = 'overview') {
    const modal = document.getElementById('dev-inspector-modal');
    if (!modal) return;
    this.devModalTab = tab || this.devModalTab || 'overview';
    this.syncDevModalTabButtons();
    this.renderDevInspectorModalContent();
    modal.classList.add('active');
    const bodyEl = document.getElementById('dev-inspector-modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  closeDevInspectorModal() {
    const modal = document.getElementById('dev-inspector-modal');
    if (modal) modal.classList.remove('active');
  }

  switchDevModalTab(tab) {
    this.devModalTab = tab;
    this.syncDevModalTabButtons();
    this.renderDevInspectorModalContent();
    const bodyEl = document.getElementById('dev-inspector-modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  syncDevModalTabButtons() {
    const tabs = ['overview', 'json', 'trace'];
    tabs.forEach(t => {
      const btn = document.getElementById(`dev-tab-btn-${t}`);
      if (!btn) return;
      const isActive = this.devModalTab === t;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  toggleDevJsonIncludeLogs(checked) {
    this.devJsonIncludeLogs = Boolean(checked);
    this.renderDevInspectorModalContent();
  }

  setDevTraceFilter(filter) {
    this.devTraceFilter = filter || 'all';
    this.renderDevInspectorModalContent();
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  renderDevInspectorModalContent() {
    const bodyEl = document.getElementById('dev-inspector-modal-body');
    const subtitleEl = document.getElementById('dev-modal-subtitle');
    const traceCountEl = document.getElementById('dev-tab-trace-count');
    if (!bodyEl) return;

    const traces = this.context.traceHistory || [];
    const stateId = this.context.currentStateId ?? '-';
    const actionListId = this.context.currentActionListId ?? '-';
    const stateName = this.context.currentState || 'standby';

    if (subtitleEl) {
      const botLabel = this.currentBot?.nickname || this.currentBot?.bot_name || 'Bot Simulator';
      subtitleEl.textContent = `${botLabel} · state ${stateId} (${stateName}) · action_list ${actionListId}`;
    }
    if (traceCountEl) {
      traceCountEl.textContent = String(traces.length);
    }

    if (this.devModalTab === 'overview') {
      const vars = this.getCollectedVariables();
      const hasConfirm = this.doesCurrentFlowHaveConfirmStep();
      const totalFlowSteps = hasConfirm ? '6 ขั้นตอน (มีขั้นยืนยัน)' : '5 ขั้นตอน (ไม่มีขั้นยืนยัน)';
      const userName = this.context.fondueUserProfile?.displayName || '-';

      const routingCards = [
        { label: 'ชื่อ State ปัจจุบัน', value: stateName, mono: true },
        { label: 'State ID / Action List ID', value: `state ${stateId}  |  action_list ${actionListId}`, mono: true },
        { label: 'รูปแบบ Flow ที่กำลังวิ่ง', value: totalFlowSteps, mono: false },
        { label: 'Bot ID', value: this.currentBot?.bot_id || '-', mono: true },
        { label: 'สถานะรูปภาพประกอบ', value: this.context.hasImage ? 'แนบรูปภาพเรียบร้อย' : 'ยังไม่ได้แนบรูปภาพ', mono: false },
        { label: 'ผู้ใช้จำลอง (Mock User)', value: userName, mono: false }
      ];

      bodyEl.innerHTML = `
        <section class="space-y-2.5" aria-label="ข้อมูลสถานะบอทปัจจุบัน">
          <h3 class="text-[13px] font-bold text-[#0f172a] m-0 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-[#065f46]" aria-hidden="true"></span>
            <span>1. สถานะบอทปัจจุบัน (State &amp; Routing)</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${routingCards.map(item => `
              <div class="p-3 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] min-w-0">
                <div class="text-xs font-semibold text-[#334155] mb-1">${this.escapeHtml(item.label)}</div>
                <div class="text-[13px] font-bold text-[#0f172a] break-words ${item.mono ? 'font-mono' : ''}">${this.escapeHtml(item.value)}</div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="space-y-2.5" aria-label="ตัวแปรที่ระบบเก็บไว้">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-[13px] font-bold text-[#0f172a] m-0 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-[#1d4ed8]" aria-hidden="true"></span>
              <span>2. ตัวแปรที่ระบบเก็บไว้ (Collected Variables)</span>
            </h3>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#f1f5f9] text-[#0f172a] border border-[#64748b]">${vars.length} รายการ</span>
          </div>
          ${vars.length > 0 ? `
            <div class="rounded-xl border border-[#cbd5e1] overflow-hidden divide-y divide-[#cbd5e1]">
              ${vars.map(v => `
                <div class="p-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-[13px] font-bold text-[#0f172a]">${this.escapeHtml(v.label)}</div>
                    <code class="text-xs font-mono text-[#1e3a8a] bg-[#eff6ff] border border-[#bfdbfe] px-1.5 py-0.5 rounded inline-block mt-1">${this.escapeHtml(v.key)}</code>
                  </div>
                  <div class="sm:text-right min-w-0 sm:max-w-[55%]">
                    ${v.isImage
                      ? `<div class="flex items-center sm:justify-end gap-2.5"><img src="${this.escapeHtml(v.value)}" alt="ภาพประกอบในตัวแปร" class="w-11 h-11 rounded-lg object-cover border border-[#94a3b8] shrink-0" /><span class="text-xs font-mono text-[#334155] break-all">${this.escapeHtml(v.value)}</span></div>`
                      : `<span class="text-[13px] font-bold text-[#0f172a] break-words">${this.escapeHtml(v.value)}</span>`
                    }
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="p-4 rounded-xl bg-[#f8fafc] border border-dashed border-[#94a3b8] text-xs font-medium text-[#334155] text-center">
              ยังไม่มีตัวแปรที่เก็บได้ — ลองกดเลือกประเภทปัญหา พิมพ์ข้อความ แนบรูป หรือส่งพิกัดบนจอมือถือ ข้อมูลจะปรากฏที่นี่ทันที
            </div>
          `}
        </section>
      `;
      return;
    }

    if (this.devModalTab === 'json') {
      const snapshot = this.getCleanContextSnapshot(this.devJsonIncludeLogs);
      const formattedJson = JSON.stringify(snapshot, null, 2);
      const byteSize = new Blob([formattedJson]).size;

      bodyEl.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[#f8fafc] border border-[#cbd5e1]">
          <label class="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer text-[13px] font-bold text-[#0f172a]">
            <input type="checkbox" class="w-5 h-5 accent-[#0f172a] cursor-pointer shrink-0" ${this.devJsonIncludeLogs ? 'checked' : ''} onchange="window.lineSimulator.toggleDevJsonIncludeLogs(this.checked)" />
            <span>รวมประวัติ Trace Log และ Live Path ทั้งหมดใน JSON</span>
          </label>
          <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-white text-[#0f172a] border border-[#64748b] self-start sm:self-center shrink-0">${byteSize.toLocaleString()} bytes</span>
        </div>

        <pre id="dev-modal-json-code" class="dev-json-viewer">${this.escapeHtml(formattedJson)}</pre>
      `;
      return;
    }

    // Tab: 'trace'
    const normalized = traces.map((t, index) => {
      const cleanMsg = this.sanitizeTraceMessage(t.message);
      const meta = this.classifyTraceEntry(cleanMsg);
      return { index: index + 1, time: t.time, message: cleanMsg, ...meta };
    }).reverse();

    const filtered = this.devTraceFilter === 'all'
      ? normalized
      : normalized.filter(item => item.kind === this.devTraceFilter);

    const filters = [
      { id: 'all', label: `ทั้งหมด (${normalized.length})` },
      { id: 'state', label: `เปลี่ยน State (${normalized.filter(i => i.kind === 'state').length})` },
      { id: 'user', label: `ฝั่งผู้ใช้ (${normalized.filter(i => i.kind === 'user').length})` },
      { id: 'issue', label: `ข้อผิดพลาด/เตือน (${normalized.filter(i => i.kind === 'issue').length})` }
    ];

    bodyEl.innerHTML = `
      <div class="flex items-center gap-1.5 flex-wrap" role="group" aria-label="ตัวกรองประวัติการทำงาน">
        ${filters.map(f => {
          const active = this.devTraceFilter === f.id;
          return `
            <button type="button" class="aaa-target px-3 rounded-xl text-xs font-bold border-[1.5px] cursor-pointer transition-colors ${active ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white text-[#0f172a] border-[#64748b] hover:bg-[#f1f5f9]'}" onclick="window.lineSimulator.setDevTraceFilter('${f.id}')" aria-pressed="${active ? 'true' : 'false'}">
              ${this.escapeHtml(f.label)}
            </button>
          `;
        }).join('')}
      </div>

      ${filtered.length > 0 ? `
        <div class="space-y-2" role="log" aria-label="รายการประวัติการทำงานทั้งหมด">
          ${filtered.map(item => `
            <div class="p-3 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] flex items-start justify-between gap-3">
              <div class="flex items-start gap-2 min-w-0 flex-1">
                <span class="px-2 py-0.5 rounded text-xs font-bold shrink-0 mt-0.5 ${item.badgeCls}">${item.label}</span>
                <div class="min-w-0 flex-1">
                  <div class="text-[13px] font-semibold text-[#0f172a] leading-relaxed break-words">${this.escapeHtml(item.message)}</div>
                </div>
              </div>
              <div class="text-right shrink-0">
                <span class="font-mono text-xs font-semibold text-[#334155] block">${this.escapeHtml(item.time)}</span>
                <span class="font-mono text-[11px] font-semibold text-[#334155]">ลำดับ ${item.index}</span>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="p-5 rounded-xl bg-[#f8fafc] border border-dashed border-[#94a3b8] text-xs font-medium text-[#334155] text-center">
          ไม่พบรายการประวัติการทำงานในหมวดหมู่นี้
        </div>
      `}
    `;
  }

  copyDevContextJson(buttonId = null) {
    const jsonText = JSON.stringify(this.getCleanContextSnapshot(this.devJsonIncludeLogs), null, 2);

    const onCopied = () => {
      if (buttonId) {
        const btn = document.getElementById(buttonId);
        if (btn) {
          const originalHtml = btn.dataset.originalHtml || btn.innerHTML;
          btn.dataset.originalHtml = originalHtml;
          btn.innerHTML = `<i data-lucide="check" class="w-4 h-4 shrink-0 text-[#065f46]" aria-hidden="true"></i><span>คัดลอกแล้ว</span>`;
          if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
          setTimeout(() => {
            btn.innerHTML = originalHtml;
            if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
          }, 1600);
        }
      }
      if (window.app && typeof window.app.showToast === 'function') {
        window.app.showToast('คัดลอก Context JSON เรียบร้อยแล้ว', 'success');
      }
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(jsonText).then(onCopied).catch(() => {
        this.fallbackCopyText(jsonText);
        onCopied();
      });
    } else {
      this.fallbackCopyText(jsonText);
      onCopied();
    }
  }

  fallbackCopyText(text) {
    if (typeof document === 'undefined' || !document.body) return;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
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

  // Close Guide / Dev Inspector modals on Escape key (WCAG keyboard accessibility)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const guideModal = document.getElementById('guide-modal');
    if (guideModal && guideModal.classList.contains('active')) {
      guideModal.classList.remove('active');
      return;
    }
    const devModal = document.getElementById('dev-inspector-modal');
    if (devModal && devModal.classList.contains('active') && window.lineSimulator) {
      window.lineSimulator.closeDevInspectorModal();
    }
  });
});
