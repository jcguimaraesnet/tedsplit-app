import { ImageResponse } from "next/og";
import { RobotIcon } from "@/lib/robot-icon";

// PNG icons of the PWA manifest: /pwa-icon/192, /pwa-icon/512 and
// /pwa-icon/maskable (512, with room for Android's crop).

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }, { size: "maskable" }];
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/pwa-icon/[size]">,
) {
  const { size } = await params;
  const pixels = size === "192" ? 192 : 512;
  if (!["192", "512", "maskable"].includes(size)) {
    return new Response("Not found", { status: 404 });
  }
  return new ImageResponse(
    <RobotIcon size={pixels} scale={size === "maskable" ? 0.56 : 0.72} />,
    { width: pixels, height: pixels },
  );
}
