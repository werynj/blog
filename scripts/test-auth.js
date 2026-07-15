// scripts/test-auth.js
// 单元式验证：在不连真实数据库的情况下，验证 authController 的鉴权分支
// 用法：  node scripts/test-auth.js
//
// 覆盖：
//   - register：参数缺失 / 用户名格式 / 邮箱格式 / 密码长度 / 重名 / 冲突邮箱 / 成功路径
//   - login：账号不存在 / 软删除 / 密码错误 / 用户名登录成功 / 邮箱登录成功

process.env.NODE_ENV = 'test';

// mock models/User，绕开真实数据库
const fakeStore = { users: [], nextId: 1 };
const bcrypt = require('bcrypt');

require.cache[require.resolve('../src/models/User')] = {
  exports: {
    User: {
      findByUsername: async (name) => fakeStore.users.find((u) => u.username === name) || null,
      findByEmail:    async (e)   => fakeStore.users.find((u) => u.email === e)      || null,
      findById:       async (id)  => fakeStore.users.find((u) => u.id === id)       || null,
      create:         async ({ username, email, password, avatar = null }) => {
        const u = { id: fakeStore.nextId++, username, email, password, avatar, is_delete: 0 };
        fakeStore.users.push(u);
        return u.id;
      },
      updateProfile: async () => 1,
    },
    pickSafe: (u) => (u ? {
      id: u.id, username: u.username, email: u.email, avatar: u.avatar, created_at: u.created_at,
    } : null),
  },
};

const ctrl = require('../src/controllers/authController');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(data)   { this.body = data; return this; },
  };
}

function makeReq(body) { return { body, user: null }; }

function expect(cond, label) {
  const tag = cond ? '✓ PASS' : '✗ FAIL';
  console.log(`  ${tag}  ${label}`);
  if (!cond) process.exitCode = 1;
}

function nextWrap() {
  const errs = [];
  return {
    errs,
    next: (err) => { if (err) errs.push(err); },
  };
}

async function run() {
  // 预置账号：用于 login 测试
  const hash = await bcrypt.hash('demo123456', 10);
  fakeStore.users.push({
    id: 100, username: 'alice', email: 'alice@example.com',
    password: hash, avatar: null, is_delete: 0,
  });
  fakeStore.users.push({
    id: 101, username: 'gone', email: 'gone@example.com',
    password: hash, avatar: null, is_delete: 1, // 软删除
  });

  console.log('\n== register ==');
  // 1. 缺少字段
  {
    const cap = nextWrap();
    await ctrl.register(makeReq({ username: 'bob' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /必填/.test(cap.errs[0].message), '缺字段 → 必填提示');
  }
  // 2. 用户名过短
  {
    const cap = nextWrap();
    await ctrl.register(makeReq({ username: 'bo', email: 'b@b.com', password: '123456' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /用户名/.test(cap.errs[0].message), '用户名前端校验');
  }
  // 3. 邮箱不合法
  {
    const cap = nextWrap();
    await ctrl.register(makeReq({ username: 'bob', email: 'no-at', password: '123456' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /邮箱格式/.test(cap.errs[0].message), '邮箱格式校验');
  }
  // 4. 密码过短
  {
    const cap = nextWrap();
    await ctrl.register(makeReq({ username: 'bob', email: 'bob@x.com', password: '123' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /密码至少/.test(cap.errs[0].message), '密码长度校验');
  }
  // 5. 用户名冲突
  {
    const cap = nextWrap();
    await ctrl.register(makeReq({ username: 'alice', email: 'new@x.com', password: 'demo123456' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /用户名已被占用/.test(cap.errs[0].message), '重名检测');
  }
  // 6. 邮箱冲突
  {
    const cap = nextWrap();
    await ctrl.register(makeReq({ username: 'newbob', email: 'alice@example.com', password: 'demo123456' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /邮箱已被注册/.test(cap.errs[0].message), '重邮箱检测');
  }
  // 7. 成功路径
  {
    const res = mockRes();
    await ctrl.register(makeReq({ username: 'charlie', email: 'charlie@example.com', password: 'demo123456' }), res, () => {});
    expect(res.statusCode === 200 && res.body && res.body.code === 0 && res.body.data && res.body.data.user, '成功路径返回用户');
  }

  console.log('\n== login ==');
  // 8. 缺字段
  {
    const cap = nextWrap();
    await ctrl.login(makeReq({ username: '' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /必填/.test(cap.errs[0].message), '缺字段检测');
  }
  // 9. 用户名不存在
  {
    const cap = nextWrap();
    await ctrl.login(makeReq({ username: 'nobody', password: 'x' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /账号或密码错误/.test(cap.errs[0].message), '未知账号');
  }
  // 10. 软删除账号
  {
    const cap = nextWrap();
    await ctrl.login(makeReq({ username: 'gone', password: 'demo123456' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /账号或密码错误/.test(cap.errs[0].message), '软删除账号拒绝登录');
  }
  // 11. 密码错
  {
    const cap = nextWrap();
    await ctrl.login(makeReq({ username: 'alice', password: 'wrong-pw' }), mockRes(), cap.next);
    expect(cap.errs.length === 1 && /账号或密码错误/.test(cap.errs[0].message), '错密码拒绝');
  }
  // 12. 用户名登录成功
  {
    const res = mockRes();
    await ctrl.login(makeReq({ username: 'alice', password: 'demo123456' }), res, () => {});
    expect(res.statusCode === 200 && res.body.code === 0 && typeof res.body.data.token === 'string' && res.body.data.user.id === 100, '用户名登录成功');
  }
  // 13. 邮箱登录成功
  {
    const res = mockRes();
    await ctrl.login(makeReq({ username: 'alice@example.com', password: 'demo123456' }), res, () => {});
    expect(res.statusCode === 200 && res.body.code === 0 && res.body.data.user.email === 'alice@example.com', '邮箱登录成功');
  }
}

run().then(() => {
  console.log(process.exitCode ? '\n=== 部分用例失败 ===' : '\n=== 全部用例通过 ===');
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
