import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { DURATION, FPS, WaterTips } from "./WaterTips";
import { CAT_DURATION, CAT_FPS, CatPlay } from "./CatPlay";
import { GUM_DURATION, GUM_FPS, GumShort } from "./GumShort";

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
      <Composition
        id="GumShort"
        component={GumShort}
        durationInFrames={GUM_DURATION}
        fps={GUM_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
