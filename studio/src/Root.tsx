import React from "react";
import { Composition, Folder } from "remotion";
import { EP01_STORY_SECONDS, Ep01Story } from "./episodes/Ep01Story";
import { FPS } from "./lib/theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Episodes">
      <Composition
        id="EP01-Laundromat"
        component={Ep01Story}
        durationInFrames={Math.ceil(EP01_STORY_SECONDS * FPS)}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </Folder>
  );
};
