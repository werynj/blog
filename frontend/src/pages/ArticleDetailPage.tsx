import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { articleApi } from '../api/articles';
import { categoryApi } from '../api/categories';
import { useAuth } from '../context/AuthContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import type { Article, Category } from '../types';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, token } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setErr('');
    articleApi
      .detail(id)
      .then((r) => {
        if (r.code === 0 && r.data) setArticle(r.data);
        else setErr(r.message);
      })
      .catch((e: Error) => setErr(e.message))
      .finally(() => setLoading(false));
    categoryApi.list().then((r) => {
      if (r.code === 0 && Array.isArray(r.data)) setCats(r.data);
    });
  }, [id]);

  const onDelete = async () => {
    if (!article || !confirm('确认删除？此操作不可撤销')) return;
    const r = await articleApi.remove(article.id);
    if (r.code === 0) nav('/');
    else alert(r.message);
  };

  if (loading) return <div className="empty">加载中…</div>;
  if (err) return <div className="empty err">{err}</div>;
  if (!article) return null;

  const isAuthor = !!token && !!user && user.id === article.author_id;
  const cat = cats.find((c) => c.id === article.category);
  const tags = Array.isArray(article.tags) ? article.tags : [];

  return (
    <article className="post">
      <h1 className="title">{article.title}</h1>
      <div className="meta">
        <span>{article.author_name || `用户${article.author_id}`}</span>
        <span>· 发布于 {new Date(article.created_at).toLocaleString()}</span>
        {article.updated_at !== article.created_at && (
          <span>· 修改于 {new Date(article.updated_at).toLocaleString()}</span>
        )}
        <span>· 👁 {article.views}</span>
        {cat && <span>· 🏷 {cat.name}</span>}
      </div>
      {article.cover && <img className="cover" src={article.cover} alt={article.title} />}
      <MarkdownRenderer source={article.content} />
      {tags.length > 0 && (
        <div className="tags">
          {tags.map((t) => (
            <span key={t} className="tag">#{t}</span>
          ))}
        </div>
      )}
      {isAuthor && (
        <div className="post-actions">
          <button type="button" onClick={() => nav(`/write/${article.id}`)}>编辑</button>
          <button type="button" className="danger" onClick={onDelete}>删除</button>
        </div>
      )}
    </article>
  );
}
