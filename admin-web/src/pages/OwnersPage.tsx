import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ownersApi } from '../api/endpoints';

export function OwnersPage() {
  const queryClient = useQueryClient();
  const { data: owners, isLoading } = useQuery({ queryKey: ['owners'], queryFn: ownersApi.list });
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');

  const createMutation = useMutation({
    mutationFn: () => ownersApi.create({ fullName, phone: phone || undefined, note: note || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      setShowForm(false);
      setFullName('');
      setPhone('');
      setNote('');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => ownersApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['owners'] }),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Nguoi dung duoc giam sat</h1>
        <button className="btn" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Huy' : '+ Them nguoi dung'}
        </button>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
          <div className="form-inline">
            <div className="form-row" style={{ flex: 1, minWidth: 180 }}>
              <label>Ho ten</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="form-row" style={{ flex: 1, minWidth: 160 }}>
              <label>So dien thoai</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-row" style={{ flex: 1, minWidth: 160 }}>
              <label>Ghi chu</label>
              <input value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <div className="form-row">
              <button className="btn" type="submit" disabled={createMutation.isPending}>
                Luu
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="card">
        {isLoading ? (
          <p>Dang tai...</p>
        ) : owners && owners.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Ho ten</th>
                <th>So dien thoai</th>
                <th>Ghi chu</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {owners.map((o) => (
                <tr key={o.id}>
                  <td>{o.fullName}</td>
                  <td>{o.phone ?? '-'}</td>
                  <td>{o.note ?? '-'}</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        if (confirm(`Xoa nguoi dung "${o.fullName}"?`)) removeMutation.mutate(o.id);
                      }}
                    >
                      Xoa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-muted">Chua co nguoi dung nao.</p>
        )}
      </div>
    </div>
  );
}
