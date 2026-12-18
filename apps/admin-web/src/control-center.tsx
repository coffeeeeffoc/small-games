import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Alert } from 'antd';
import { createControlApi, type Permission, type Session } from './control-api';
import { ConfigWorkspace } from './config-workspace';
import { MembersPage } from './members-page';
import { RolesPage } from './roles-page';
import { AuditPage } from './audit-page';
import { ReleasesPage } from './release-page';
import { PlayersPage } from './players-page';
import { LocalGames } from './local-games';

const localConsole = location.host === '127.0.0.1:5182';

const pages = [
  ['/config', '公共配置', 'control.read'],
  ['/games', '游戏状态', 'control.read'],
  ['/releases', '发布记录', 'control.read'],
  ['/players', '玩家查询', 'control.read'],
  ['/members', '成员', 'members.read'],
  ['/roles', '角色', 'roles.read'],
  ['/audit', '审计', 'audit.read'],
] as const;
export function ControlNavigation({ session }: { session: Session }) {
  const [local, setLocal] = useState(false);
  const { search, pathname } = useLocation();
  useEffect(() => {
    if (!localConsole || !session.permissions.includes('control.read')) return;
    const abort = new AbortController();
    fetch('/api/local-games', { method: 'HEAD', signal: abort.signal })
      .then((r) => setLocal(r.headers.get('x-local-games') === '1'))
      .catch(() => {});
    return () => abort.abort();
  }, [session]);
  if (!session.permissions.length) return null;
  return (
    <nav className="control-nav" aria-label="管理导航">
      <NavLink to="/" end>
        欢迎
      </NavLink>
      {local && (
        <Link
          to="/games?local"
          className={pathname === '/games' && search === '?local' ? 'active' : undefined}
        >
          试玩维护
        </Link>
      )}
      {pages
        .filter(([, , permission]) => session.permissions.includes(permission))
        .map(([path, title]) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => (isActive && search !== '?local' ? 'active' : '')}
          >
            {title}
          </NavLink>
        ))}
    </nav>
  );
}
export function ControlCenter({
  session,
  refresh,
}: {
  session: Session;
  refresh: () => Promise<void>;
}) {
  const { pathname, search } = useLocation();
  const api = useMemo(() => createControlApi(session, refresh), [session.csrfToken]);
  const permission = pages.find(([path]) => path === pathname)?.[2] as Permission | undefined;
  if (!permission || !session.permissions.includes(permission))
    return (
      <section className="control-center">
        <Alert
          type="warning"
          title="你没有此页面的访问权限。"
          description={<Link to="/">返回欢迎页</Link>}
        />
      </section>
    );
  return (
    <section className="control-center">
      {localConsole && pathname === '/games' && search === '?local' ? (
        <LocalGames session={session} />
      ) : pathname === '/config' || pathname === '/games' ? (
        <ConfigWorkspace
          key={pathname}
          api={api}
          session={session}
          gamesOnly={pathname === '/games'}
        />
      ) : pathname === '/releases' ? (
        <ReleasesPage api={api} session={session} />
      ) : pathname === '/members' ? (
        <MembersPage api={api} session={session} />
      ) : pathname === '/players' ? (
        <PlayersPage api={api} />
      ) : pathname === '/roles' ? (
        <RolesPage api={api} session={session} />
      ) : (
        <AuditPage api={api} />
      )}
    </section>
  );
}
