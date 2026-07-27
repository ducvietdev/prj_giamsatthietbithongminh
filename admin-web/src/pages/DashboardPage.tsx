import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/endpoints';

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h} gio ${m} phut`;
  return `${m} phut`;
}

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: dashboardApi.summary,
    refetchInterval: 30000,
  });

  if (isLoading || !data) return <p>Dang tai...</p>;

  return (
    <div>
      <h1>Tong quan</h1>
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="stat-label">Tong so thiet bi</div>
          <div className="stat-value">{data.totalDevices}</div>
        </div>
        <div className="card">
          <div className="stat-label">Thiet bi online (24h)</div>
          <div className="stat-value">{data.onlineDevices}</div>
        </div>
        <div className="card">
          <div className="stat-label">Vi pham hom nay</div>
          <div className="stat-value danger">{data.violationsToday.count}</div>
          <div className="text-muted">{formatDuration(data.violationsToday.durationSeconds)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Vi pham 7 ngay qua</div>
          <div className="stat-value danger">{data.violationsThisWeek.count}</div>
          <div className="text-muted">{formatDuration(data.violationsThisWeek.durationSeconds)}</div>
        </div>
      </div>

      <div className="card">
        <h2>Thiet bi vi pham nhieu nhat (7 ngay qua)</h2>
        {data.topViolatingDevices.length === 0 ? (
          <p className="text-muted">Chua co vi pham nao.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Thiet bi</th>
                <th>Nguoi dung</th>
                <th>So lan vi pham</th>
                <th>Tong thoi gian</th>
              </tr>
            </thead>
            <tbody>
              {data.topViolatingDevices.map((d) => (
                <tr key={d.deviceId}>
                  <td>{d.deviceName}</td>
                  <td>{d.ownerName ?? '-'}</td>
                  <td>{d.violationCount}</td>
                  <td>{formatDuration(Number(d.totalDurationSeconds))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
