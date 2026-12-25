import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LayoutGrid, Megaphone, Palette, Rocket, Rows3 } from "lucide-react";
import { hubTitlesOf, relativeTime, resolvePalette, staffName } from "../lib/catalog";
import { useCms } from "../lib/store";
import { launchItems } from "../lib/launch";
import { HomeScreen, PhoneFrame } from "../components/AppPreview";

export const OverviewPage: React.FC = () => {
  const { config, banners, canManage, launchStats } = useCms();
  const palette = useMemo(() => resolvePalette("light", config!.theme), [config]);
  const c = config!;

  const shown = c.features.filter((f) => f.enabled).length;
  const layoutSections = [...c.homeSections, ...Object.values(c.screenSections ?? {}).flat()];
  const hiddenSections = layoutSections.filter((s) => !s.visible).length;
  const live = banners.filter((b) => b.status === "live").length;
  const scheduled = banners.filter((b) => b.status === "scheduled").length;
  const taps = banners.reduce((sum, b) => sum + b.clickCount, 0);
  const views = banners.reduce((sum, b) => sum + (b.impressionCount ?? 0), 0);
  const links = c.customTiles.filter((t) => t.enabled).length;
  const moved = c.features.filter((f) => f.placement !== f.defaults.placement).length;
  const themed = Object.keys(c.theme.light).length + Object.keys(c.theme.dark).length;
  const launches = launchItems(c.features, c.customTiles);
  const soon = launches.filter((i) => i.launch.state === "coming_soon").length;
  const rolling = launches.filter((i) => i.launch.state === "rolling_out").length;
  const paused = launches.filter((i) => i.launch.state === "paused");
  const waiting = Object.values(launchStats).reduce((sum, s) => sum + s.waiting, 0);

  const cards = [
    {
      to: "/features",
      icon: LayoutGrid,
      title: "Features & tiles",
      value: `${shown} of ${c.features.length} shown`,
      note: [c.features.length - shown > 0 ? `${c.features.length - shown} hidden` : "none hidden", `${moved} moved`, `${links} link tile${links === 1 ? "" : "s"}`].join(" · ")
    },
    {
      to: "/launches",
      icon: Rocket,
      title: "Launches",
      value: soon + rolling + paused.length ? `${soon + rolling + paused.length} in flight` : "Everything live",
      note: [`${soon} coming soon`, `${rolling} rolling out`, `${paused.length} paused`, waiting ? `${waiting.toLocaleString()} waiting` : null].filter(Boolean).join(" · ")
    },
    {
      to: "/layout",
      icon: Rows3,
      title: "Screen layouts",
      value: `${1 + Object.keys(c.screenSections ?? {}).length} screens`,
      note: hiddenSections ? `${hiddenSections} block${hiddenSections === 1 ? "" : "s"} hidden` : "All blocks visible"
    },
    {
      to: "/banners",
      icon: Megaphone,
      title: "Banners & ads",
      value: `${live} live`,
      note: `${scheduled} scheduled · ${views.toLocaleString()} views · ${taps.toLocaleString()} taps${views ? ` · CTR ${((taps / views) * 100).toFixed(1)}%` : ""}`
    },
    {
      to: "/theme",
      icon: Palette,
      title: "Theme",
      value: themed ? `${themed} colours changed` : "App default",
      note: "Light & dark mode"
    }
  ];

  const alerts = (
    <>
      {c.settings.maintenance.enabled && (
        <p className="notice notice-error">
          <span>
            <strong>Maintenance mode is on.</strong> The app is blocked for everyone. <Link to="/settings">Turn it off in App settings</Link>
          </span>
        </p>
      )}
      {paused.length > 0 && (
        <p className="notice notice-error">
          <span>
            <strong>{paused.length === 1 ? `${paused[0].title} is paused.` : `${paused.length} features are paused.`}</strong> People see a “short break” sheet
            instead. <Link to="/launches">Resume in Launches</Link>
          </span>
        </p>
      )}
    </>
  );

  return (
    <div className="page">
      <header className="live">
        <div className="live-copy">
          <h1>What the app shows right now</h1>
          <p>
            {c.updatedAt
              ? `Version ${c.version}, published ${relativeTime(c.updatedAt)} by ${staffName(c.updatedBy)}.`
              : "Nothing changed yet, so the app uses its built-in layout."}
          </p>
          <div className="live-actions">
            <Link to="/features" className="btn btn-white">
              Edit tiles
            </Link>
            <Link to="/layout" className="btn btn-clear">
              Arrange screens
            </Link>
          </div>
        </div>
        <div className="live-phone">
          <PhoneFrame palette={palette}>
            <HomeScreen sections={c.homeSections} hubTitles={hubTitlesOf(c)} features={c.features} links={c.customTiles} banners={banners} palette={palette} mode="light" />
          </PhoneFrame>
        </div>
      </header>

      {alerts}

      <nav className="ov-rows" aria-label="Sections">
        {cards.map(({ to, icon: Icon, title, value, note }) => (
          <Link key={to} to={to}>
            <Icon size={20} />
            <span>{title}</span>
            <strong>{value}</strong>
            <small>{note}</small>
            <ArrowRight size={18} />
          </Link>
        ))}
      </nav>

      <div className="ov-foot">
        <dl className="facts">
          <div>
            <dt>Update prompts</dt>
            <dd>
              {c.settings.update.minVersion || c.settings.update.latestVersion || c.settings.update.forceShowAll
                ? [
                    c.settings.update.minVersion && `force below v${c.settings.update.minVersion}`,
                    c.settings.update.forceShowAll ? "shown to all users" : c.settings.update.latestVersion && `suggest below v${c.settings.update.latestVersion}`
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : "Off"}
            </dd>
          </div>
          <div>
            <dt>Your access</dt>
            <dd>{canManage ? "Can edit and publish" : "View only (ask a Super Admin for cms.manage)"}</dd>
          </div>
        </dl>
        <ul className="tips">
          <li>People get changes when they next open the app or come back to it.</li>
          <li>
            Made a mistake? <Link to="/history">History</Link> restores any earlier version. Nothing here can break an old build.
          </li>
          <li>Hiding every feature in a hub also hides that hub on Home.</li>
        </ul>
      </div>
    </div>
  );
};
