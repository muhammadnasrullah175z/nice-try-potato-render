import { Composition } from "remotion";
import { Video } from "./Video";
import { Cover } from "./Cover";
import cap from "./captions.json";

export const Root = () => (
  <>
    <Composition id="Main" component={Video} fps={30} width={1080} height={1920}
      durationInFrames={Math.ceil(cap.durationSec * 30)} />
    <Composition id="Cover" component={Cover} fps={30} width={1080} height={1920}
      durationInFrames={Math.ceil(cap.durationSec * 30)} />
  </>
);
