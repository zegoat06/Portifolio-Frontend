import { useState } from 'react'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { FormField } from '../../../components/common/FormField.jsx'

export function RolesPermissionsPage() {
  const { db, notify } = useApp()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Content Manager')
  const [invites, setInvites] = useState([])

  function handleInvite(e) {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    setInvites((prev) => [
      { id: `${Date.now()}`, email: inviteEmail.trim(), role: inviteRole, status: 'Pending' },
      ...prev,
    ])
    setInviteEmail('')
    setInviteOpen(false)
    notify({ title: 'Invitation queued', description: `Invite created for ${inviteEmail.trim()}.` })
  }

  return (
    <div className="nb-stack-6">
      <div className="studio-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Roles &amp; permissions</h1>
          <p>Give each staff member access to the tools they need.</p>
        </div>
        <Button variant="primary" onClick={() => setInviteOpen((v) => !v)}>
          Invite team member
        </Button>
      </div>

      {inviteOpen && (
        <form className="nb-card nb-stack-4" onSubmit={handleInvite}>
          <h2 style={{ fontSize: 20 }}>Invite staff member</h2>
          <div className="nb-form-grid">
            <FormField id="inv-email" label="Work email" required>
              <input
                id="inv-email"
                type="email"
                className="nb-input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@nyasabytes.com"
              />
            </FormField>
            <FormField id="inv-role" label="Role">
              <select
                id="inv-role"
                className="nb-select"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
              >
                <option value="Administrator">Administrator</option>
                <option value="Content Manager">Content Manager</option>
                <option value="Training Manager">Training Manager</option>
              </select>
            </FormField>
          </div>
          <div className="nb-row">
            <Button type="submit" variant="primary" size="sm">Send invitation</Button>
            <Button variant="secondary" size="sm" onClick={() => setInviteOpen(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <section className="nb-card">
        <h2 style={{ fontSize: 24, marginBottom: 4 }}>Permissions overview</h2>
        <p style={{ fontSize: 13, color: 'var(--nb-text-muted)', marginBottom: 16 }}>
          Example permission matrix. Only administrators can change roles and workspace settings.
        </p>

        <div className="studio-table-wrap" style={{ border: 'none' }}>
          <table className="studio-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>Administrator</th>
                <th>Content Manager</th>
                <th>Training Manager</th>
              </tr>
            </thead>
            <tbody>
              {db.permissionsMatrix.map((row) => (
                <tr key={row.area}>
                  <td className="studio-table__primary">{row.area}</td>
                  <td><StatusBadge label={row.admin} /></td>
                  <td><StatusBadge label={row.contentManager} /></td>
                  <td><StatusBadge label={row.trainingManager} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="nb-alert nb-alert--success">
        Publishing, archiving and access changes should be recorded with the actor and timestamp.
        Limit training staff to training-related registrations.
      </div>

      <section className="nb-card">
        <h2 style={{ fontSize: 22, marginBottom: 6 }}>Team access</h2>
        <p style={{ fontSize: 14, color: 'var(--nb-text-muted)' }}>
          Invite staff with the minimum access they need. Review pending invitations and remove
          access when someone leaves.
        </p>
        {invites.length === 0 ? (
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--nb-navy)', marginTop: 10 }}>
            No staff records shown in this example.
          </p>
        ) : (
          <div style={{ marginTop: 14 }} className="nb-stack-2">
            {invites.map((inv) => (
              <div key={inv.id} className="studio-list-row">
                <strong>{inv.email}</strong>
                <span>{inv.role} · {inv.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
