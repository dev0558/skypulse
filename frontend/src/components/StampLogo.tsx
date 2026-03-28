export function StampLogo({ size = 64 }: { size?: number }) {
  return <img src="/logo.png" alt="SkyPulse" width={size} height={size} style={{ borderRadius: "50%" }} />;
}
