// scripts/inspect.js
// 打印当前注册的路由，调试用
const app = require('../src/app');

function walk(stack, prefix = '') {
  stack.forEach((l) => {
    if (l.route) {
      const methods = Object.keys(l.route.methods).map((m) => m.toUpperCase()).join(',');
      console.log(methods.padEnd(12), prefix + l.route.path);
    } else if (l.name === 'router' && l.handle && l.handle.stack) {
      const match = (l.regexp.fast_slash ? '/?' : l.regexp.source.match(/api\/(\w+)/));
      const seg = match && match[1] ? '/' + match[1] : '';
      walk(l.handle.stack, prefix + seg);
    }
  });
}

console.log('=== Registered Routes ===');
walk(app._router.stack);
