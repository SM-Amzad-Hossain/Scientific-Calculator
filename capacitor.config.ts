import { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.calcpro.app",
  appName: "Calc Pro",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
};

export default config;
