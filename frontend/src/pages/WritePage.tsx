import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { articleApi } from '../api/articles';
import { categoryApi } from '../api/categories';
import MarkdownRenderer from '../components/MarkdownRenderer';
import type { Category } from '../types';

const SAMPLE = `# 在这里写下标题

开始用 Markdown 写下你的想法…

- 支持列表
- 支持 \`行内代码\`
- 支持 [外链](https://example.com)
- 支持 **加粗**、*斜体*、~~删除线~~

\`\`\`js
console.log('代码块也支持')
\`\`\`
`;

export default function WritePage() {
  const { id } = useParams();
  const isEdit = !!id;
  const nav = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState(SAMPLE);
  const [cover, setCover] = useState<string>(''); // 可以是 URL 或 base64
  const [category, setCategory] = useState<number | ''>('');
  const [tagsText, setTagsText] = useState('');
  const [cats, setCats] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(isEdit);

  // 加载分类 + 编辑模式下的旧数据
  useEffect(() => {
    categoryApi.list().then((r) => {
      if (r.code === 0 && Array.isArray(r.data)) setCats(r.data);
    });
    if (!isEdit || !id) return;
    articleApi
      .detail(id)
      .then((r) => {
        if (r.code !== 0 || !r.data) {
          setErr(r.message || '加载失败');
          return;
        }
        setTitle(r.data.title);
        setContent(r.data.content);
        setCover(r.data.cover || '');
        setCategory(r.data.category || '');
        setTagsText(Array.isArray(r.data.tags) ? r.data.tags.join(', ') : '');
      })
      .catch((e: Error) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // 封面：转 base64 简化（生产环境应上传到对象存储）
  const onPickCover = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      alert('封面图请小于 4MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCover(String(reader.result));
    reader.readAsDataURL(file);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setErr('标题不能为空'); return; }
    if (!content.trim()) { setErr('正文不能为空'); return; }
    setSaving(true); setErr('');
    try {
      const tags = tagsText.split(',').map((s) => s.trim()).filter(Boolean);
      const payload = {
        title: title.trim(),
        content,
        cover: cover || null,
        category: category === '' ? null : Number(category),
        tags,
      };
      const r = isEdit
        ? await articleApi.update(id!, payload)
        : await articleApi.create(payload);
      if (r.code === 0 && r.data) {
        nav(`/post/${r.data.id}`);
      } else {
        setErr(r.message);
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="empty">加载中…</div>;

  return (
    <form className="write" onSubmit={onSubmit}>
      <input
        className="title-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="标题"
        maxLength={120}
        required
      />

      <div className="meta-row">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value ? Number(e.target.value) : '')}
        >
          <option value="">选择分类</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          placeholder="标签，用逗号分隔"
        />
        <label className="upload-btn">
          <input type="file" accept="image/*" hidden onChange={onPickCover} />
          {cover ? '已选封面（点击替换）' : '上传封面'}
        </label>
        {cover && (
          <button type="button" className="link-btn" onClick={() => setCover('')}>清除</button>
        )}
      </div>
      {cover && <img src={cover} className="cover-preview" alt="" />}

      <div className="split">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="开始用 Markdown 写作…"
        />
        <div className="preview"><MarkdownRenderer source={content} /></div>
      </div>

      {err && <div className="err">{err}</div>}

      <div className="write-actions">
        <button type="submit" className="submit-btn" disabled={saving}>
          {saving ? '保存中…' : (isEdit ? '更新文章' : '发布文章')}
        </button>
      </div>
    </form>
  );
}
