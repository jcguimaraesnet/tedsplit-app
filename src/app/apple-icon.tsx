import { ImageResponse } from "next/og";
import { RobotIcon } from "@/lib/robot-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Icon of the iPhone home screen, where notices need the app installed. */
export default function AppleIcon() {
  return new ImageResponse(<RobotIcon size={180} />, size);
}
