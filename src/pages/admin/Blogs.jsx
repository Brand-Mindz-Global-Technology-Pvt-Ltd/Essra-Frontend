import { useEffect, useState } from 'react';
import { FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import AdminDialog from '@/components/admin/AdminDialog';
import DataState from '@/components/admin/DataState';
import { adminClient } from '@/lib/http/adminClient';
import { adminClasses } from '@/styles/admin.classes';

const emptyContent = { introduction: '', summary: '', sections: [], preparation: null, comparison: null, closing: null, faqHeading: 'Frequently Asked Questions', faq: [], referencesHeading: 'References', references: [] };
const emptyPost = { slug: '', title: '', heading: '', highlight: '', description: '', image: '', heroAlt: '', author: 'ESSRA Editorial Team', authorDescription: '', readingMinutes: 5, publishedAt: '', status: 'Draft', relatedStory: false, content: emptyContent };
const inputClass = 'min-h-10 w-full rounded-lg border border-[#e8dec8] bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#bf0013]';
const dateLabel = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : '—';

function EditorField({ label, value, onChange, multiline = false, rows = 3, required = false, maxLength }) {
  const common = { required, maxLength, className: inputClass, value: value ?? '', onChange: (event) => onChange(event.target.value) };
  return <label className="grid gap-1 text-sm">{label}{multiline ? <textarea {...common} rows={rows} /> : <input {...common} />}</label>;
}

function ArticleContentEditor({ content, update }) {
  const set = (key, value) => update({ ...content, [key]: value });
  const patchList = (key, index, value) => set(key, content[key].map((item, i) => i === index ? value : item));
  const removeListItem = (key, index) => set(key, content[key].filter((_, i) => i !== index));
  const addRow = (key, row) => set(key, [...content[key], row]);
  return <div className="grid gap-4">
    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <h4 className="font-semibold">Opening</h4>
      <EditorField label="Opening paragraph" multiline rows={4} maxLength={10000} value={content.introduction} onChange={(value) => set('introduction', value)} />
      <EditorField label="Short follow-up or summary (optional)" multiline rows={3} maxLength={3000} value={content.summary} onChange={(value) => set('summary', value)} />
    </section>

    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-semibold">Article sections</h4><button type="button" className={adminClasses('bm-outline-button')} onClick={() => set('sections', [...content.sections, { id: `article-section-${Date.now()}-${content.sections.length}`, heading: '', headingContinuation: '', highlight: '', paragraphs: [''] }])}>Add section</button></div>
      <p className="text-xs leading-5 text-[#68635f]">Use a short, clear heading for each section. Highlight text is optional and receives the ESSRA red accent.</p>
      {content.sections.map((section, index) => <fieldset key={section.id} className="grid gap-3 rounded-lg border border-[#eee5d8] p-3 sm:grid-cols-2"><legend className="px-1 text-sm font-semibold">Section {index + 1}</legend>
        <EditorField label="Heading" required maxLength={180} value={section.heading} onChange={(heading) => patchList('sections', index, { ...section, heading })} />
        <EditorField label="Heading continuation (optional)" maxLength={180} value={section.headingContinuation} onChange={(headingContinuation) => patchList('sections', index, { ...section, headingContinuation })} />
        <EditorField label="Highlighted words (optional)" maxLength={120} value={section.highlight} onChange={(highlight) => patchList('sections', index, { ...section, highlight })} />
        <div className="grid gap-2 sm:col-span-2"><span className="text-sm">Paragraphs</span>{section.paragraphs.map((paragraph, paragraphIndex) => <div key={`${section.id}-p-${paragraphIndex}`} className="flex items-start gap-2"><textarea required rows={3} maxLength={5000} className={inputClass} aria-label={`Section ${index + 1} paragraph ${paragraphIndex + 1}`} value={paragraph} onChange={(event) => patchList('sections', index, { ...section, paragraphs: section.paragraphs.map((item, i) => i === paragraphIndex ? event.target.value : item) })} /><button type="button" className={adminClasses('bm-outline-button')} onClick={() => patchList('sections', index, { ...section, paragraphs: section.paragraphs.filter((_, i) => i !== paragraphIndex) })}>Remove</button></div>)}<button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => patchList('sections', index, { ...section, paragraphs: [...section.paragraphs, ''] })}>Add paragraph</button></div>
        <button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start text-[#bf0013]`} onClick={() => removeListItem('sections', index)}>Remove section</button>
      </fieldset>)}
    </section>

    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <div className="flex items-center justify-between gap-3"><h4 className="font-semibold">Preparation steps</h4><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(content.preparation)} onChange={(event) => set('preparation', event.target.checked ? { heading: '', introduction: '', steps: [] } : null)} />Include</label></div>
      {content.preparation && <><EditorField label="Section heading" required maxLength={180} value={content.preparation.heading} onChange={(heading) => set('preparation', { ...content.preparation, heading })} /><EditorField label="Introduction (optional)" multiline maxLength={2000} value={content.preparation.introduction} onChange={(introduction) => set('preparation', { ...content.preparation, introduction })} /><div className="grid gap-3">{content.preparation.steps.map((step, index) => <div key={index} className="grid gap-2 rounded-lg border border-[#eee5d8] p-3 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)_auto] sm:items-start"><EditorField label={`Step ${index + 1}`} required maxLength={180} value={step.title} onChange={(title) => set('preparation', { ...content.preparation, steps: content.preparation.steps.map((item, i) => i === index ? { ...item, title } : item) })} /><EditorField label="Instructions" required multiline rows={3} maxLength={5000} value={step.text} onChange={(text) => set('preparation', { ...content.preparation, steps: content.preparation.steps.map((item, i) => i === index ? { ...item, text } : item) })} /><button type="button" className={adminClasses('bm-outline-button')} onClick={() => set('preparation', { ...content.preparation, steps: content.preparation.steps.filter((_, i) => i !== index) })}>Remove</button></div>)}<button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => set('preparation', { ...content.preparation, steps: [...content.preparation.steps, { title: '', text: '' }] })}>Add step</button></div></>}
    </section>

    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <div className="flex items-center justify-between gap-3"><h4 className="font-semibold">Comparison table</h4><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(content.comparison)} onChange={(event) => set('comparison', event.target.checked ? { heading: '', introduction: '', columns: ['', '', ''], rows: [] } : null)} />Include</label></div>
      {content.comparison && <><EditorField label="Table heading" required maxLength={180} value={content.comparison.heading} onChange={(heading) => set('comparison', { ...content.comparison, heading })} /><EditorField label="Introduction (optional)" multiline maxLength={2000} value={content.comparison.introduction} onChange={(introduction) => set('comparison', { ...content.comparison, introduction })} /><div className="grid gap-3 sm:grid-cols-3">{content.comparison.columns.map((column, index) => <EditorField key={index} label={`Column ${index + 1}`} required maxLength={120} value={column} onChange={(value) => set('comparison', { ...content.comparison, columns: content.comparison.columns.map((item, i) => i === index ? value : item) })} />)}</div><div className="grid gap-2"><span className="text-sm font-medium">Table rows</span>{content.comparison.rows.map((row, rowIndex) => <div key={rowIndex} className="grid gap-2 rounded-lg border border-[#eee5d8] p-3 sm:grid-cols-3">{row.map((cell, cellIndex) => <EditorField key={cellIndex} label={`Row ${rowIndex + 1}, column ${cellIndex + 1}`} required maxLength={500} value={cell} onChange={(value) => set('comparison', { ...content.comparison, rows: content.comparison.rows.map((r, i) => i === rowIndex ? r.map((c, j) => j === cellIndex ? value : c) : r) })} />)}<button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => set('comparison', { ...content.comparison, rows: content.comparison.rows.filter((_, i) => i !== rowIndex) })}>Remove row</button></div>)}<button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => set('comparison', { ...content.comparison, rows: [...content.comparison.rows, ['', '', '']] })}>Add table row</button></div></>}
    </section>

    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <div className="flex items-center justify-between gap-3"><h4 className="font-semibold">Closing sections and tips</h4><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(content.closing)} onChange={(event) => set('closing', event.target.checked ? { tipsHeading: '', tips: [], modernHeading: '', modernHighlight: '', modernText: '', finalHeading: '', finalText: '' } : null)} />Include</label></div>
      {content.closing && <><EditorField label="Tips heading (optional)" maxLength={180} value={content.closing.tipsHeading} onChange={(tipsHeading) => set('closing', { ...content.closing, tipsHeading })} /><div className="grid gap-2">{content.closing.tips.map((tip, index) => <div key={index} className="grid gap-2 rounded-lg border border-[#eee5d8] p-3 sm:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)_auto]"><EditorField label="Tip title" required maxLength={180} value={tip.title} onChange={(title) => set('closing', { ...content.closing, tips: content.closing.tips.map((item, i) => i === index ? { ...item, title } : item) })} /><EditorField label="Tip details" required multiline maxLength={5000} value={tip.text} onChange={(text) => set('closing', { ...content.closing, tips: content.closing.tips.map((item, i) => i === index ? { ...item, text } : item) })} /><button type="button" className={adminClasses('bm-outline-button')} onClick={() => set('closing', { ...content.closing, tips: content.closing.tips.filter((_, i) => i !== index) })}>Remove</button></div>)}<button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => set('closing', { ...content.closing, tips: [...content.closing.tips, { title: '', text: '' }] })}>Add tip</button></div><div className="grid gap-3 border-t border-[#eee5d8] pt-3 sm:grid-cols-2"><EditorField label="Optional section heading" maxLength={180} value={content.closing.modernHeading} onChange={(modernHeading) => set('closing', { ...content.closing, modernHeading })} /><EditorField label="Highlighted words (optional)" maxLength={120} value={content.closing.modernHighlight} onChange={(modernHighlight) => set('closing', { ...content.closing, modernHighlight })} /><EditorField label="Section text" multiline rows={3} maxLength={5000} value={content.closing.modernText} onChange={(modernText) => set('closing', { ...content.closing, modernText })} /><EditorField label="Final heading (optional)" maxLength={180} value={content.closing.finalHeading} onChange={(finalHeading) => set('closing', { ...content.closing, finalHeading })} /><EditorField label="Final paragraph" multiline rows={3} maxLength={5000} value={content.closing.finalText} onChange={(finalText) => set('closing', { ...content.closing, finalText })} /></div></>}
    </section>

    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <h4 className="font-semibold">Frequently asked questions</h4><EditorField label="FAQ section heading" maxLength={180} value={content.faqHeading} onChange={(faqHeading) => set('faqHeading', faqHeading)} />
      {content.faq.map((item, index) => <div key={index} className="grid gap-2 rounded-lg border border-[#eee5d8] p-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto]"><EditorField label={`Question ${index + 1}`} required maxLength={500} value={item.question} onChange={(question) => patchList('faq', index, { ...item, question })} /><EditorField label="Answer" required multiline rows={3} maxLength={5000} value={item.answer} onChange={(answer) => patchList('faq', index, { ...item, answer })} /><button type="button" className={adminClasses('bm-outline-button')} onClick={() => removeListItem('faq', index)}>Remove</button></div>)}
      <button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => addRow('faq', { question: '', answer: '' })}>Add question</button>
    </section>

    <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4">
      <h4 className="font-semibold">References</h4><EditorField label="References section heading" maxLength={180} value={content.referencesHeading} onChange={(referencesHeading) => set('referencesHeading', referencesHeading)} />
      {content.references.map((item, index) => <div key={index} className="grid gap-2 rounded-lg border border-[#eee5d8] p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"><EditorField label={`Reference ${index + 1}`} required maxLength={300} value={item.label} onChange={(label) => patchList('references', index, { ...item, label })} /><EditorField label="HTTPS source URL" required maxLength={2000} value={item.url} onChange={(url) => patchList('references', index, { ...item, url })} /><button type="button" className={adminClasses('bm-outline-button')} onClick={() => removeListItem('references', index)}>Remove</button></div>)}
      <button type="button" className={`${adminClasses('bm-outline-button')} justify-self-start`} onClick={() => addRow('references', { label: '', url: '' })}>Add reference</button>
    </section>
  </div>;
}

export default function Blogs() {
  const [items, setItems] = useState([]); const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1); const [search, setSearch] = useState(''); const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false); const [deleteItem, setDeleteItem] = useState(null); const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    adminClient.get('blogs', { query: { page, pageSize: 20, search, status }, signal: controller.signal })
      .then((result) => { setItems(result.items); setTotal(result.total); setError(''); })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, search, status, revision]);

  function openEditor(item = null) {
    setError(''); setNotice('');
    setDraft(item ? { ...item, publishedAt: item.publishedAt ? new Date(item.publishedAt).toISOString().slice(0, 16) : '', content: { ...emptyContent, ...item.content, sections: item.content?.sections || [], faq: item.content?.faq || [], references: item.content?.references || [] } } : { ...emptyPost, content: { ...emptyContent } });
  }
  function change(name, value) { setDraft((current) => ({ ...current, [name]: value })); }
  function changeContent(content) { setDraft((current) => ({ ...current, content })); }
  async function save(event) {
    event.preventDefault(); if (saving) return;
    const content = draft.content;
    if (new TextEncoder().encode(JSON.stringify(content)).byteLength > 60000) { setError('Article content must be under 60 KB. Shorten the text or remove unused sections.'); return; }
    setSaving(true); setError('');
    try {
      const body = { ...draft, content, publishedAt: draft.publishedAt ? new Date(draft.publishedAt).toISOString() : null, ...(draft.id ? { expectedRevision: draft.revision } : {}) };
      await adminClient.save('blogs', body, draft.id);
      setDraft(null); setNotice(draft.id ? 'Article saved.' : 'Article created.'); setRevision((v) => v + 1);
    } catch (cause) { setError(cause.message); }
    finally { setSaving(false); }
  }
  async function remove() {
    setSaving(true); setError('');
    try { await adminClient.remove('blogs', deleteItem.id); setDeleteItem(null); setRevision((v) => v + 1); }
    catch (cause) { setError(cause.message); }
    finally { setSaving(false); }
  }

  return <div className={adminClasses('bm-listing-page')}>
    <div className={adminClasses('bm-page-heading')}>
      <div><h2>Blog</h2><p>Create, review and publish Food Journal articles.</p></div>
      <button type="button" className={adminClasses('bm-primary-button')} onClick={() => openEditor()}><Plus size={16} /> New article</button>
    </div>
    <section className={adminClasses('bm-panel')}>
      <p className="mb-5 rounded-lg border border-[#e8dec8] bg-[#fbf9f2] p-4 text-sm leading-6 text-[#625b55]">Drafts stay private. Published articles appear on the public Food Journal and article pages after the blog database migration has been applied.</p>
      {notice && <p role="status" className="mb-4 text-sm text-green-800">{notice}</p>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><strong>All articles <span className="ml-2 rounded-full bg-[#fbf9f2] px-3 py-1 text-xs font-normal text-[#bf0013]">{loading ? '—' : `${total} records`}</span></strong><div className="flex flex-wrap gap-2"><label className="relative"><Search size={15} className="absolute left-3 top-3 text-[#766d66]"/><input aria-label="Search blog articles" className={inputClass+' w-64 pl-9'} placeholder="Search title or slug" value={search} onChange={(e)=>{setSearch(e.target.value);setPage(1)}} /></label><select aria-label="Filter by publication status" className={inputClass+' w-auto'} value={status} onChange={(e)=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option><option>Draft</option><option>Published</option><option>Archived</option></select></div></div>
      <DataState loading={loading} error={error && !draft && !deleteItem ? { message: error } : null} onRetry={()=>setRevision(v=>v+1)}>
        <div className={adminClasses('bm-table-scroll')}><table className={adminClasses('bm-table')}><thead><tr>{['Article','Slug','Status','Published','Read time','Actions'].map((x)=><th key={x}>{x}</th>)}</tr></thead><tbody>
          {items.map((item)=><tr key={item.id}><td className="min-w-48"><span className="inline-flex items-center gap-2 font-semibold"><FileText size={15}/>{item.title}</span></td><td>{item.slug}</td><td><span className="rounded-full bg-[#fbf9f2] px-2.5 py-1 text-xs">{item.status}</span></td><td>{dateLabel(item.publishedAt)}</td><td>{item.content?.readingMinutes || item.readingMinutes} min</td><td><div className="flex gap-2"><button type="button" aria-label={`Edit ${item.title}`} className="rounded-lg border border-[#e8dec8] p-2" onClick={()=>openEditor(item)}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${item.title}`} className="rounded-lg border border-[#e8dec8] p-2 text-[#bf0013]" onClick={()=>{setError('');setDeleteItem(item)}}><Trash2 size={15}/></button></div></td></tr>)}
          {!items.length && <tr><td colSpan={6} className="py-8 text-center">No blog articles found.</td></tr>}
        </tbody></table></div>
        <div className="mt-4 flex items-center justify-between text-sm"><span>Showing {items.length ? (page-1)*20+1 : 0}–{(page-1)*20+items.length} of {total}</span><div className="flex items-center gap-2"><button className={adminClasses('bm-outline-button')} disabled={page<=1} onClick={()=>setPage(v=>v-1)}>Previous</button><span>{page}</span><button className={adminClasses('bm-outline-button')} disabled={page*20>=total} onClick={()=>setPage(v=>v+1)}>Next</button></div></div>
      </DataState>
    </section>
    {draft && <AdminDialog title={draft.id ? 'Edit article' : 'Create article'} onClose={()=>{if(!saving)setDraft(null)}} busy={saving} wide>
      <form onSubmit={save} className="grid gap-5">
        <section className="grid gap-4 rounded-xl border border-[#e8dec8] p-4 sm:grid-cols-2"><h3 className="font-semibold sm:col-span-2">Article identity and search preview</h3>
          <label className="grid gap-1 text-sm">Article title<input required maxLength={220} className={inputClass} value={draft.title} onChange={e=>change('title',e.target.value)}/><span className="text-xs text-[#68635f]">Give each story its own clear, specific title.</span></label>
          <label className="grid gap-1 text-sm">URL slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} className={inputClass} value={draft.slug} onChange={e=>change('slug',e.target.value)}/></label>
          <label className="grid gap-1 text-sm">Visible heading<input required maxLength={180} className={inputClass} value={draft.heading} onChange={e=>change('heading',e.target.value)}/><span className="text-xs text-[#68635f]">Use a short, plain-language heading that tells readers what this article covers.</span></label>
          <label className="grid gap-1 text-sm">Highlighted heading text (optional)<input maxLength={120} className={inputClass} value={draft.highlight} onChange={e=>change('highlight',e.target.value)}/></label>
          <label className="grid gap-1 text-sm sm:col-span-2">Card and SEO description<textarea required maxLength={500} rows={2} className={inputClass} value={draft.description} onChange={e=>change('description',e.target.value)}/></label>
        </section>
        <section className="grid gap-4 rounded-xl border border-[#e8dec8] p-4 sm:grid-cols-2"><h3 className="font-semibold sm:col-span-2">Hero image and byline</h3>
    <label className="grid gap-1 text-sm sm:col-span-2">Hero image URL or image data<input required className={inputClass} value={draft.image} onChange={e=>change('image',e.target.value)} placeholder="https://image.example/article.webp"/><span className="text-xs text-[#68635f]">Use an HTTPS image URL or an optimized JPEG, PNG or WebP image.</span></label>
          <label className="grid gap-1 text-sm sm:col-span-2">Image alternative text<input required maxLength={250} className={inputClass} value={draft.heroAlt} onChange={e=>change('heroAlt',e.target.value)}/></label>
          <label className="grid gap-1 text-sm">Author<input required maxLength={120} className={inputClass} value={draft.author} onChange={e=>change('author',e.target.value)}/></label>
          <label className="grid gap-1 text-sm">Estimated reading time (minutes)<input required type="number" min="1" max="240" className={inputClass} value={draft.readingMinutes} onChange={e=>change('readingMinutes',Number(e.target.value))}/></label>
          <label className="grid gap-1 text-sm sm:col-span-2">Author introduction<input maxLength={500} className={inputClass} value={draft.authorDescription} onChange={e=>change('authorDescription',e.target.value)}/></label>
        </section>
        <section className="grid gap-4 rounded-xl border border-[#e8dec8] p-4 sm:grid-cols-3"><h3 className="font-semibold sm:col-span-3">Publication</h3>
          <label className="grid gap-1 text-sm">Status<select className={inputClass} value={draft.status} onChange={e=>change('status',e.target.value)}><option>Draft</option><option>Published</option><option>Archived</option></select></label>
          <label className="grid gap-1 text-sm">Publication date and time<input type="datetime-local" className={inputClass} value={draft.publishedAt} onChange={e=>change('publishedAt',e.target.value)}/></label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={draft.relatedStory} onChange={e=>change('relatedStory',e.target.checked)}/>Show in related articles</label>
        </section>
        <section className="grid gap-3 rounded-xl border border-[#e8dec8] p-4"><div><h3 className="font-semibold">Article content</h3><p className="mt-1 text-sm leading-6 text-[#68635f]">Write this article independently. Add only the sections it needs, give each section a clear heading, and remove anything that does not apply.</p></div><ArticleContentEditor content={draft.content} update={changeContent}/><p className="text-xs text-[#68635f]">Article content is validated before saving and must stay under 60 KB. Reference links must use HTTPS.</p></section>
        {error && <p role="alert" className="text-sm text-[#bf0013]">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" className={adminClasses('bm-outline-button')} disabled={saving} onClick={()=>setDraft(null)}>Cancel</button><button type="submit" className={adminClasses('bm-primary-button')} disabled={saving}>{saving?'Saving...':draft.status==='Published'?'Save & publish':'Save draft'}</button></div>
      </form>
    </AdminDialog>}
    {deleteItem && <AdminDialog title="Delete article?" busy={saving} onClose={()=>setDeleteItem(null)}><p>Delete “{deleteItem.title}”? This cannot be undone.</p>{error&&<p role="alert" className="mt-3 text-sm text-[#bf0013]">{error}</p>}<div className="mt-6 flex justify-end gap-2"><button type="button" className={adminClasses('bm-outline-button')} onClick={()=>setDeleteItem(null)} disabled={saving}>Cancel</button><button type="button" className={adminClasses('bm-primary-button')} onClick={remove} disabled={saving}>{saving?'Deleting...':'Delete article'}</button></div></AdminDialog>}
  </div>;
}
