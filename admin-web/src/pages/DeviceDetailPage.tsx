import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { devicesApi, ownersApi, schedulesApi, violationsApi } from '../api/endpoints';

const DAY_LABELS = ['Chu nhat', 'Thu 2', 'Thu 3', 'Thu 4', 'Thu 5', 'Thu 6', 'Thu 7'];

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h${m}p`;
  return `${m}p`;
}

export function DeviceDetailPage() {
  const { id } = useParams();
  const deviceId = Number(id);
  const queryClient = useQueryClient();

  const { data: device } = useQuery({ queryKey: ['device', deviceId], queryFn: () => devicesApi.get(deviceId) });
  const { data: owners } = useQuery({ queryKey: ['owners'], queryFn: ownersApi.list });
  const { data: schedules } = useQuery({
    queryKey: ['schedules', deviceId],
    queryFn: () => schedulesApi.listForDevice(deviceId),
  });
  const { data: violations } = useQuery({
    queryKey: ['violations', { deviceId }],
    queryFn: () => violationsApi.list({ deviceId, limit: 20 }),
  });
  const { data: usageSessions } = useQuery({
    queryKey: ['usage-sessions', deviceId],
    queryFn: () => devicesApi.usageSessions(deviceId),
  });

  const [newKey, setNewKey] = useState<string | null>(null);
  const [dayOfWeek, setDayOfWeek] = useState('');
  const [startTime, setStartTime] = useState('06:00');
  const [endTime, setEndTime] = useState('20:00');
  const [label, setLabel] = useState('');

  const updateOwnerMutation = useMutation({
    mutationFn: (newOwnerId: string) =>
      devicesApi.update(deviceId, { ownerId: newOwnerId ? Number(newOwnerId) : undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['device', deviceId] }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: () =>
      devicesApi.update(deviceId, { status: device?.status === 'active' ? 'inactive' : 'active' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['device', deviceId] }),
  });

  const regenerateMutation = useMutation({
    mutationFn: () => devicesApi.regenerateKey(deviceId),
    onSuccess: (res) => setNewKey(res.apiKey),
  });

  const addScheduleMutation = useMutation({
    mutationFn: () =>
      schedulesApi.create(deviceId, {
        dayOfWeek: dayOfWeek === '' ? null : Number(dayOfWeek),
        startTime,
        endTime,
        label: label || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules', deviceId] });
      setLabel('');
    },
  });

  const removeScheduleMutation = useMutation({
    mutationFn: (scheduleId: number) => schedulesApi.remove(scheduleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedules', deviceId] }),
  });

  const handleAddSchedule = (e: FormEvent) => {
    e.preventDefault();
    addScheduleMutation.mutate();
  };

  if (!device) return <p>Dang tai...</p>;

  return (
    <div>
      <Link to="/devices" className="text-muted">
        &larr; Danh sach thiet bi
      </Link>
      <h1 style={{ marginTop: 8 }}>{device.name}</h1>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 20 }}>
        <div className="card">
          <h2>Thong tin thiet bi</h2>
          <div className="form-row">
            <label>Chu thiet bi</label>
            <select
              value={device.ownerId ?? ''}
              onChange={(e) => updateOwnerMutation.mutate(e.target.value)}
            >
              <option value="">-- Chua gan --</option>
              {owners?.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label>Trang thai</label>
            <div>
              <span className={`badge ${device.status === 'active' ? 'badge-success' : 'badge-muted'}`}>
                {device.status === 'active' ? 'Dang hoat dong' : 'Ngung hoat dong'}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                style={{ marginLeft: 10 }}
                onClick={() => toggleStatusMutation.mutate()}
              >
                {device.status === 'active' ? 'Vo hieu hoa' : 'Kich hoat lai'}
              </button>
            </div>
          </div>
          <div className="form-row">
            <label>Lan cuoi hoat dong</label>
            <div>{device.lastSeenAt ? new Date(device.lastSeenAt).toLocaleString('vi-VN') : 'Chua ket noi'}</div>
          </div>
          <div className="form-row">
            <label>Device UID</label>
            <div className="text-muted" style={{ fontFamily: 'monospace' }}>
              {device.deviceUid}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => regenerateMutation.mutate()}>
            Tao lai API key
          </button>
          {newKey && (
            <div className="key-box">
              API key moi (chi hien thi mot lan): <br />
              {newKey}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Khung gio cho phep su dung</h2>
          <form onSubmit={handleAddSchedule} style={{ marginBottom: 14 }}>
            <div className="form-inline">
              <div className="form-row" style={{ minWidth: 130 }}>
                <label>Ngay</label>
                <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)}>
                  <option value="">Moi ngay</option>
                  {DAY_LABELS.map((d, i) => (
                    <option key={i} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row" style={{ minWidth: 100 }}>
                <label>Tu</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
              <div className="form-row" style={{ minWidth: 100 }}>
                <label>Den</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
              </div>
              <div className="form-row" style={{ flex: 1, minWidth: 120 }}>
                <label>Ghi chu</label>
                <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="VD: Gio hoc" />
              </div>
              <div className="form-row">
                <button className="btn btn-sm" type="submit">
                  Them
                </button>
              </div>
            </div>
          </form>

          {schedules && schedules.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Ngay</th>
                  <th>Tu</th>
                  <th>Den</th>
                  <th>Ghi chu</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((s) => (
                  <tr key={s.id}>
                    <td>{s.dayOfWeek === null ? 'Moi ngay' : DAY_LABELS[s.dayOfWeek]}</td>
                    <td>{s.startTime}</td>
                    <td>{s.endTime}</td>
                    <td>{s.label ?? '-'}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeScheduleMutation.mutate(s.id)}
                      >
                        Xoa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-muted">
              Chua co khung gio nao &mdash; thiet bi dang <strong>khong bi gioi han</strong>.
            </p>
          )}
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h2>Vi pham gan day</h2>
          {violations && violations.items.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Bat dau</th>
                  <th>Ket thuc</th>
                  <th>Thoi luong</th>
                </tr>
              </thead>
              <tbody>
                {violations.items.map((v) => (
                  <tr key={v.id}>
                    <td>{new Date(v.startedAt).toLocaleString('vi-VN')}</td>
                    <td>{new Date(v.endedAt).toLocaleTimeString('vi-VN')}</td>
                    <td>{formatDuration(v.durationSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-muted">Chua co vi pham nao.</p>
          )}
        </div>

        <div className="card">
          <h2>Phien su dung gan day</h2>
          {usageSessions && usageSessions.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Ung dung</th>
                  <th>Bat dau</th>
                  <th>Thoi luong</th>
                </tr>
              </thead>
              <tbody>
                {usageSessions.slice(0, 20).map((u) => (
                  <tr key={u.id}>
                    <td>{u.appName ?? u.appPackage ?? 'Man hinh'}</td>
                    <td>{new Date(u.startedAt).toLocaleString('vi-VN')}</td>
                    <td>{formatDuration(u.durationSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-muted">Chua co du lieu su dung.</p>
          )}
        </div>
      </div>
    </div>
  );
}
