import { type FormEvent, useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types';

export default function ProfilePage() {
  const { user, logout, refresh } = useAuth();
  const [profile, setProfile] = useState<User | null>(user);
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [msg, setMsg] = useState('');
  const [msgKind, setMsgKind] = useState<'ok' | 'err'>('ok');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiClient.get('/user/profile').then((r) => {
      if (r.data?.code === 0 && r.data.data) {
        const p = r.data.data as User;
        setProfile(p);
        setEmail(p.email);
        setAvatar(p.avatar || '');
      }
    });
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    if (newPw && newPw.length < 6) {
      setMsg('新密码至少 6 位');
      setMsgKind('err');
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {};
      if (profile && email !== profile.email) payload.email = email;
      if (avatar !== (profile?.avatar || '')) payload.avatar = avatar;
      if (newPw) {
        payload.oldPassword = oldPw;
        payload.newPassword = newPw;
      }
      if (!Object.keys(payload).length) {
        setMsg('没有可保存的修改');
        setMsgKind('ok');
        return;
      }
      const r = await apiClient.put('/user/profile', payload);
      if (r.data?.code === 0 && r.data.data) {
        setProfile(r.data.data as User);
        setEmail((r.data.data as User).email);
        setAvatar((r.data.data as User).avatar || '');
        setMsg('保存成功');
        setMsgKind('ok');
        setOldPw('');
        setNewPw('');
        await refresh();
      } else {
        setMsg(r.data?.message || '保存失败');
        setMsgKind('err');
      }
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : '保存失败');
      setMsgKind('err');
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <div className="empty">加载中…</div>;

  return (
    <div className="profile">
      <h1>个人中心</h1>
      <form onSubmit={save}>
        <div className="row">
          <label>
            用户名
            <input value={profile.username} disabled />
          </label>
        </div>
        <div className="row">
          <label>
            邮箱
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
        </div>
        <div className="row">
          <label>
            头像 URL
            <input
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://..."
            />
          </label>
          {avatar && <img src={avatar} className="avatar-preview" alt="" />}
        </div>

        <fieldset>
          <legend>修改密码</legend>
          <label>
            旧密码
            <input
              type="password"
              value={oldPw}
              onChange={(e) => setOldPw(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          <label>
            新密码
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="不修改请留空，至少 6 位"
              autoComplete="new-password"
            />
          </label>
        </fieldset>

        {msg && <div className={msgKind === 'ok' ? 'msg ok' : 'msg err'}>{msg}</div>}

        <div className="actions">
          <button type="submit" disabled={saving}>
            {saving ? '保存中…' : '保存'}
          </button>
          <button type="button" onClick={logout}>退出登录</button>
        </div>
      </form>
    </div>
  );
}
