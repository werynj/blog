import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [username, setU] = useState('');
  const [password, setP] = useState('');
  const [err, setErr] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      await login(username.trim(), password);
      const from = params.get('from');
      nav(from ? decodeURIComponent(from) : '/', { replace: true });
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : '登录失败');
    }
  };

  return (
    <div className="auth-card">
      <h1>登录</h1>
      <form onSubmit={onSubmit}>
        <label>
          账号
          <input
            value={username}
            onChange={(e) => setU(e.target.value)}
            placeholder="用户名或邮箱"
            autoComplete="username"
            required
          />
        </label>
        <label>
          密码
          <input
            type="password"
            value={password}
            onChange={(e) => setP(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {err && <div className="err">{err}</div>}
        <button type="submit" disabled={loading}>
          {loading ? '登录中…' : '登录'}
        </button>
      </form>
      <p>还没账号？<Link to="/register">去注册</Link></p>
    </div>
  );
}
