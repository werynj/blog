import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const nav = useNavigate();
  const [username, setU] = useState('');
  const [email, setE] = useState('');
  const [password, setP] = useState('');
  const [err, setErr] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      await register(username.trim(), email.trim(), password);
      nav('/login', { replace: true, state: { justRegistered: true } });
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : '注册失败');
    }
  };

  return (
    <div className="auth-card">
      <h1>注册</h1>
      <form onSubmit={onSubmit}>
        <label>
          用户名
          <input
            value={username}
            onChange={(e) => setU(e.target.value)}
            placeholder="3-20 位，支持中英文、数字"
            required
          />
        </label>
        <label>
          邮箱
          <input
            type="email"
            value={email}
            onChange={(e) => setE(e.target.value)}
            required
          />
        </label>
        <label>
          密码
          <input
            type="password"
            value={password}
            onChange={(e) => setP(e.target.value)}
            placeholder="至少 6 位"
            autoComplete="new-password"
            required
          />
        </label>
        {err && <div className="err">{err}</div>}
        <button type="submit" disabled={loading}>
          {loading ? '注册中…' : '注册'}
        </button>
      </form>
      <p>已有账号？<Link to="/login">去登录</Link></p>
    </div>
  );
}
