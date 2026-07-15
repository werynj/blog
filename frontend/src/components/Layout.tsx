import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/" className="brand">个人博客</Link>
        <nav>
          <Link to="/">首页</Link>
          {user ? (
            <>
              <Link to="/write">写文章</Link>
              <Link to="/profile">@{user.username}</Link>
              <button
                type="button"
                className="link-btn"
                onClick={() => { logout(); nav('/'); }}
              >
                退出
              </button>
            </>
          ) : (
            <>
              <Link to="/login">登录</Link>
              <Link to="/register">注册</Link>
            </>
          )}
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
