import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { articleApi } from '../api/articles';
import { categoryApi } from '../api/categories';
import type { Article, Category } from '../types';

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, parseInt(params.get('page') || '1', 10));
  const categoryParam = params.get('category');
  const category = categoryParam ? Number(categoryParam) : undefined;
  const keyword = params.get('keyword') || '';

  const [list, setList] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [cats, setCats] = useState<Category[]>([]);
  const [searchText, setSearchText] = useState(keyword);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const PAGE_SIZE = 10;

  // 拉分类
  useEffect(() => {
    categoryApi.list().then((r) => {
      if (r.code === 0 && Array.isArray(r.data)) setCats(r.data);
    });
  }, []);

  // 拉文章列表
  useEffect(() => {
    setLoading(true);
    setErr('');
    articleApi
      .list({ page, pageSize: PAGE_SIZE, category, keyword: keyword || undefined })
      .then((r) => {
        if (r.code === 0 && r.data) {
          setList(r.data.list);
          setTotal(r.data.total);
        } else {
          setErr(r.message);
        }
      })
      .catch((e: Error) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [page, category, keyword]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const updateParam = (next: Record<string, string | undefined>) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => {
      if (v === undefined || v === '') p.delete(k);
      else p.set(k, v);
    });
    setParams(p);
  };

  return (
    <div className="home">
      <div className="search-bar">
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') updateParam({ keyword: searchText.trim() || undefined, page: '1' });
          }}
          placeholder="搜索标题或正文…"
        />
        <button type="button" onClick={() => updateParam({ keyword: searchText.trim() || undefined, page: '1' })}>
          搜索
        </button>
      </div>

      <div className="category-tabs">
        <button
          type="button"
          className={!category ? 'active' : ''}
          onClick={() => updateParam({ category: undefined, page: '1' })}
        >
          全部
        </button>
        {cats.map((c) => (
          <button
            type="button"
            key={c.id}
            className={category === c.id ? 'active' : ''}
            onClick={() => updateParam({ category: String(c.id), page: '1' })}
          >
            {c.name}
          </button>
        ))}
      </div>

      {err && <div className="empty err">{err}</div>}
      {loading && !err && <div className="empty">加载中…</div>}
      {!loading && !err && list.length === 0 && <div className="empty">暂无文章</div>}

      <div className="article-grid">
        {list.map((a) => (
          <Link key={a.id} to={`/post/${a.id}`} className="article-card">
            {a.cover ? <img src={a.cover} alt={a.title} /> : <div className="cover-empty">无封面</div>}
            <h3>{a.title}</h3>
            <div className="meta">
              <span>{a.author_name || `用户${a.author_id}`}</span>
              <span>· {new Date(a.created_at).toLocaleString()}</span>
              <span>· 👁 {a.views}</span>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button type="button" disabled={page <= 1} onClick={() => updateParam({ page: String(page - 1) })}>
            上一页
          </button>
          <span>{page} / {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => updateParam({ page: String(page + 1) })}>
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
