import { useRef } from 'react'
import { StatusBadge } from '@shared/components/common/StatusBadge.jsx'
import { Button } from '@shared/components/common/Button.jsx'
import { ArrowUpRightIcon, UploadIcon } from '@shared/components/common/Icons.jsx'

export function EditorPublishPanel({
  statusBadge = 'Draft changes',
  statusSelect,
  onSaveDraft,
  onPreview,
  onPublish,
  publishLabel = 'Publish changes',
  onArchive,
  archiveLabel = 'Archive item',
  onRestore,
  restoreLabel = 'Restore previous version',
  coverImage = '',
  coverAlt = '',
  onCoverChange,
  onCoverAltChange,
  saving = false,
}) {
  const fileRef = useRef(null)

  function handleFile(event) {
    const file = event.target.files?.[0]
    if (!file || !onCoverChange) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) return
    if (file.size > 10 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = () => {
      onCoverChange(String(reader.result || ''))
    }
    reader.readAsDataURL(file)
  }

  return (
    <>
    <aside className="studio-publish-panel" aria-label="Publishing controls">
      <h2>Publishing</h2>
      <div>
        <StatusBadge label={statusBadge} variant={statusBadge === 'Published' ? 'mint' : 'neutral'} />
      </div>
      <p>Save changes as a draft. Preview before updating the public listing.</p>

      {statusSelect && <div style={{ marginBlock: 4 }}>{statusSelect}</div>}

      <div className="nb-stack-2" style={{ marginTop: 4 }}>
        {onSaveDraft && (
          <Button variant="secondary" onClick={onSaveDraft} disabled={saving}>
            {saving ? 'Saving draft...' : 'Save draft'}
          </Button>
        )}
        {onPreview && (
          <Button variant="secondary" onClick={onPreview}>
            <span>Preview draft</span>
            <ArrowUpRightIcon size={14} />
          </Button>
        )}
        {onPublish && (
          <Button variant="primary" onClick={onPublish} disabled={saving}>
            {publishLabel}
          </Button>
        )}
        {onRestore && (
          <Button variant="secondary" onClick={onRestore} style={{ marginTop: 6 }}>
            {restoreLabel}
          </Button>
        )}
        {onArchive && (
          <Button variant="secondary" onClick={onArchive} style={{ marginTop: 6 }}>
            {archiveLabel}
          </Button>
        )}
      </div>

      <div className="studio-cover-box">
        <h3>Cover image</h3>
        <p>PNG or JPG · Add an image and a meaningful description.</p>
        {coverImage && (
          <img src={coverImage} alt={coverAlt || 'Cover preview'} className="studio-cover-preview" />
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg"
          className="sr-only"
          onChange={handleFile}
        />
        <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
          <UploadIcon size={14} />
          <span>Upload image</span>
        </Button>
      </div>

      {onCoverAltChange && (
        <div className="nb-field" style={{ marginTop: 4 }}>
          <label htmlFor="cover-alt-input" className="nb-label">
            Image description
          </label>
          <input
            id="cover-alt-input"
            className="nb-input"
            value={coverAlt}
            maxLength={240}
            onChange={(e) => onCoverAltChange(e.target.value)}
            placeholder="Describe what the image shows"
          />
        </div>
      )}
    </aside>
    <div className="studio-mobile-actions" aria-label="Quick publish actions">
      {onSaveDraft && (
        <Button variant="secondary" size="sm" onClick={onSaveDraft} disabled={saving}>
          {saving ? 'Saving...' : 'Save draft'}
        </Button>
      )}
      {onPublish && (
        <Button variant="primary" size="sm" onClick={onPublish} disabled={saving}>
          {publishLabel}
        </Button>
      )}
    </div>
    </>
  )
}
