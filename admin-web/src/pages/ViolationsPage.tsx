import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { devicesApi, ownersApi, violationsApi } from '../api/endpoints';

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h} gio ${m} phut`;
  return `${m} phut`;
}

export function ViolationsPage() {
  const [deviceId, setDeviceId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const { data: devices } = useQuery({ queryKey: ['devices'], queryFn: devicesApi.list });
  const { data: owners } = useQuery({ queryKey: ['owners'], queryFn: ownersApi.list });

  const { data, isLoading } = useQuery({
    queryKey: ['violations', { deviceId, ownerId, from, to, page }],
    queryFn: () =>
      violationsApi.list({
        deviceId: deviceId ? Number(deviceId) : undefined,
        ownerId: ownerId ? Number(ownerId) : undefined,
        from: from ? new Date(from).toISOString() : undefined,
        to: to ? new Date(to).toISOString() : undefined,
        page,
        limit: 25,
      }),
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <h1>Danh sach vi pham</h1>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="form-inline">
          <div className="form-row" style={{ minWidth: 180 }}>
            <label>Thiet bi</label>
            <select
              value={deviceId}
              onChange={(e) => {
                setDeviceId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tat ca thiet bi</option>
              {devices?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row" style={{ minWidth: 180 }}>
            <label>Nguoi dung</label>
            <select
              value={ownerId}
              onChange={(e) => {
                setOwnerId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tat ca nguoi dung</option>
              {owners?.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label>Tu ngay</label>
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="form-row">
            <label>Den ngay</label>
            <input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <p>Dang tai...</p>
        ) : data && data.items.length > 0 ? (
          <>
            <table>
              <thead>
                <tr>
                  <th>Thiet bi</th>
                  <th>Nguoi dung</th>
                  <th>Bat dau</th>
                  <th>Ket thuc</th>
                  <th>Thoi luong</th>
                  <th>Ly do</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <Link to={`/devices/${v.deviceId}`}>{v.device?.name ?? `#${v.deviceId}`}</Link>
                    </td>
                    <td>{v.owner?.fullName ?? '-'}</td>
                    <td>{new Date(v.startedAt).toLocaleString('vi-VN')}</td>
                    <td>{new Date(v.endedAt).toLocaleString('vi-VN')}</td>
                    <td>{formatDuration(v.durationSeconds)}</td>
                    <td>{v.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="toolbar" style={{ marginTop: 12, marginBottom: 0 }}>
              <span className="text-muted">
                Trang {data.page} / {totalPages} &middot; {data.total} vi pham
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Truoc
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Sau
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="text-muted">Khong co vi pham nao phu hop.</p>
        )}
      </div>
    </div>
  );
}
