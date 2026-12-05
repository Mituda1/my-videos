import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { DURATION, FPS, WaterTips } from "./WaterTips";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="WaterTips"
        component={WaterTips}
        durationInFrames={DURATION}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
