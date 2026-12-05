import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { DURATION, FPS, WaterTips } from "./WaterTips";
import { CAT_DURATION, CAT_FPS, CatPlay } from "./CatPlay";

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
      <Composition
        id="CatPlay"
        component={CatPlay}
        durationInFrames={CAT_DURATION}
        fps={CAT_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
