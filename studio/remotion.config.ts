/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Episode folders (backgrounds, audio) are served as static files.
// staticFile("01_Laundromat/backgrounds/BG01.jpg") → ../Episodes/01_Laundromat/backgrounds/BG01.jpg
Config.setPublicDir("../Episodes");
