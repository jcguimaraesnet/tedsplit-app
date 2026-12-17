// The Ted robot as a PNG app icon, for the iPhone home screen (apple-icon) and
// the PWA manifest (/pwa-icon/192 and /512). Same drawing as src/app/icon.svg,
// on a full blue square: the system rounds the corners itself.

const ROBOT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 44">
<line x1="24" y1="9" x2="24" y2="5" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="24" cy="4" r="3" fill="#ffffff"/>
<rect x="2.5" y="20" width="5" height="11" rx="2.5" fill="#ffffff"/>
<rect x="40.5" y="20" width="5" height="11" rx="2.5" fill="#ffffff"/>
<rect x="6" y="9" width="36" height="33" rx="11" fill="#ffffff"/>
<circle cx="17" cy="21" r="4" fill="#1c3d96"/>
<circle cx="31" cy="21" r="4" fill="#1c3d96"/>
<circle cx="17.8" cy="21.6" r="1.7" fill="#ffffff"/>
<circle cx="31.8" cy="21.6" r="1.7" fill="#ffffff"/>
<rect x="14" y="30.5" width="8" height="4" rx="1.2" fill="#2e86ab"/>
<rect x="22.8" y="30.5" width="4" height="4" rx="1.2" fill="#e07a1f"/>
<rect x="27.6" y="30.5" width="6.4" height="4" rx="1.2" fill="#1f8a70"/>
</svg>`;

const robotSrc = `data:image/svg+xml;base64,${Buffer.from(ROBOT).toString("base64")}`;

/**
 * The icon at `size` pixels. `scale` is how much of the square the robot
 * takes: smaller for maskable icons, which Android may crop to a circle.
 */
export function RobotIcon({
  size,
  scale = 0.72,
}: {
  size: number;
  scale?: number;
}) {
  const width = Math.round(size * scale);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#1c3d96",
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: rendered to PNG by ImageResponse */}
      <img
        src={robotSrc}
        width={width}
        height={Math.round((width * 44) / 48)}
        alt=""
      />
    </div>
  );
}
