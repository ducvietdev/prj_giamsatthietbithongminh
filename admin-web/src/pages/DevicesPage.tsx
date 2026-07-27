import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { devicesApi, ownersApi } from '../api/endpoints';
import type { Device } from '../api/types';

function statusBadge(device: Device) {
  if (device.status !== 'active') return <span className="badge badge-muted">Ngung hoat dong</span>;
  const online = device.lastSeenAt && Date.now() - new Date(device.lastSeenAt).getTime() < 24 * 60 * 60 * 1000;
  return online ? (
    <span className="badge badge-success">Online</span>
  ) : (
    <span className="badge badge-muted">Offline</span>
  );
}

export function DevicesPage() {
  const queryClient = useQueryClient();
  const { data: devices, isLoading } = useQuery({ queryKey: ['devices'], queryFn: devicesApi.list });
  const { data: owners } = useQuery({ queryKey: ['owners'], queryFn: ownersApi.list });

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [newCredentials, setNewCredentials] = useState<{ deviceUid: string; apiKey: string } | null>(null);

  const createMutation = useMutation({
    mutationFn: () => devicesApi.create({ name, ownerId: ownerId ? Number(ownerId) : undefined }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setShowForm(false);
      setName('');
      setOwnerId('');
      setNewCredentials({ deviceUid: res.device.deviceUid, apiKey: res.apiKey });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => devicesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['devices'] }),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Thiet bi</h1>
        <button className="btn" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Huy' : '+ Them thiet bi'}
        </button>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
          <div className="form-inline">
            <div className="form-row" style={{ flex: 1, minWidth: 180 }}>
              <label>Ten thiet bi</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-row" style={{ flex: 1, minWidth: 180 }}>
              <label>Chu thiet bi</label>
              <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
                <option value="">-- Chon nguoi dung --</option>
                {owners?.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <button className="btn" type="submit" disabled={createMutation.isPending}>
                Tao thiet bi
              </button>
            </div>
          </div>
        </form>
      )}

      {newCredentials && (
        <div className="modal-backdrop" onClick={() => setNewCredentials(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Thong tin ket noi thiet bi</h2>
            <p className="text-muted">
              Nhap 2 gia tri nay vao app tren dien thoai. Ma API key chi hien thi mot lan duy nhat.
            </p>
            <label>Device UID</label>
            <div className="key-box">{newCredentials.deviceUid}</div>
            <label style={{ marginTop: 12 }}>API Key</label>
            <div className="key-box">{newCredentials.apiKey}</div>
            <div className="modal-actions">
              <button className="btn" onClick={() => setNewCredentials(null)}>
                Da luu, dong lai
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {isLoading ? (
          <p>Dang tai...</p>
        ) : devices && devices.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Ten thiet bi</th>
                <th>Chu thiet bi</th>
                <th>Trang thai</th>
                <th>Lan cuoi hoat dong</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d.id}>
                  <td>
                    <Link to={`/devices/${d.id}`}>{d.name}</Link>
                  </td>
                  <td>{d.owner?.fullName ?? '-'}</td>
                  <td>{statusBadge(d)}</td>
                  <td>{d.lastSeenAt ? new Date(d.lastSeenAt).toLocaleString('vi-VN') : 'Chua ket noi'}</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        if (confirm(`Xoa thiet bi "${d.name}"?`)) removeMutation.mutate(d.id);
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
          <p className="text-muted">Chua co thiet bi nao.</p>
        )}
      </div>
    </div>
  );
}
