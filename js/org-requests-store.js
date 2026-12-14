// Shared request store for Org Chart adjustment requests (Prototype persistence via localStorage)
(function (global) {
  const STORAGE_KEY = 'traffy_org_tree_requests_v1';

  const DEFAULT_REQUESTS = [
    {
      id: 'REQ-2569-014',
      orgId: '7333',
      orgName: 'จังหวัดนครราชสีมา',
      type: 'add',
      parentPath: '34794.7333.23180',
      parentName: 'สำนักงานจังหวัดนครราชสีมา (ศูนย์ดำรงธรรมจังหวัดนครราชสีมา)',
      childId: '99104',
      childName: 'เทศบาลตำบลจอหอ จ.นครราชสีมา',
      targetLevel: 4,
      requester: 'ผู้ดูแลหน่วยงาน จ.นครราชสีมา (#7333)',
      reason: 'เปิดจุดรับแจ้งเรื่องร้องเรียนใหม่ในเขตอำเภอเมือง',
      date: '8 ธ.ค. 2569 11:20',
      status: 'pending'
    },
    {
      id: 'REQ-2569-013',
      orgId: '151',
      orgName: 'Traffy @ ITS Lab2',
      type: 'add',
      parentPath: '151.1302',
      parentName: '!@B',
      childId: '99101',
      childName: 'ทีมทดสอบระบบย่อย (สาขา 2)',
      targetLevel: 3,
      requester: 'ผู้ดูแลหน่วยงาน #151',
      reason: 'เปิดหน่วยรับเรื่องเพิ่มเติมเพื่อแยกคิวงานทดสอบ',
      date: '8 ธ.ค. 2569 10:15',
      status: 'pending'
    },
    {
      id: 'REQ-2569-012',
      orgId: '151',
      orgName: 'Traffy @ ITS Lab2',
      type: 'remove',
      parentPath: '151.9589',
      parentName: '151.9589',
      childId: '9589',
      childPath: '151.9589.9589',
      childName: 'MomoBot',
      targetLevel: 3,
      requester: 'ผู้ดูแลหน่วยงาน #151',
      reason: 'ปิดการใช้งานบอททดสอบเก่าที่ไม่ได้ใช้งานแล้ว',
      date: '7 ธ.ค. 2569 16:40',
      status: 'pending'
    },
    {
      id: 'REQ-2569-011',
      orgId: '102',
      orgName: 'เทศบาลนครนนทบุรี',
      type: 'add',
      parentPath: '102.401',
      parentName: 'สำนักปลัดเทศบาลนครนนทบุรี',
      childId: '88210',
      childName: 'ฝ่ายป้องกันและบรรเทาสาธารณภัย (ศูนย์ย่อย)',
      targetLevel: 3,
      requester: 'ผู้ดูแลหน่วยงาน เทศบาลนครนนทบุรี (#102)',
      reason: 'แยกสายรับเรื่องเหตุฉุกเฉินและสาธารณภัย',
      date: '6 ธ.ค. 2569 09:05',
      status: 'approved'
    }
  ];

  function load() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return DEFAULT_REQUESTS.map(r => ({ ...r }));
  }

  function save(list) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch (_) {}
  }

  function add(req) {
    const list = load();
    list.unshift(req);
    save(list);
    return list;
  }

  function updateStatus(id, status) {
    const list = load();
    const target = list.find(r => r.id === id);
    if (target) {
      target.status = status;
      save(list);
    }
    return list;
  }

  function reset() {
    const list = DEFAULT_REQUESTS.map(r => ({ ...r }));
    save(list);
    return list;
  }

  global.OrgRequestsStore = { load, save, add, updateStatus, reset };
})(window);
