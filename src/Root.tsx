import "./index.css";
import "./fonts";
import { Composition } from "remotion";
import { Demo, demoSchema } from "./demo/Demo";
import { Maman, mamanSchema } from "./v01/Maman";
import { SONG_START, SONG_END } from "./v01/timing";
import { Asheghetam, asheghetamSchema } from "./v02/Reel";
import * as T2 from "./v02/timing";

// Every video = one <Composition>. Add yours below (import it, give it an id, size, fps and length).
export const RemotionRoot: React.FC = () => (
  <>
    {/* Vertical reel 1080x1920, 30fps, 8 s */}
    <Composition id="Demo" component={Demo} width={1080} height={1920} fps={30} durationInFrames={240}
      defaultProps={demoSchema} />
    {/* Same scene, horizontal 1920x1080 (YouTube) */}
    <Composition id="Demo-Wide" component={Demo} width={1920} height={1080} fps={30} durationInFrames={240}
      defaultProps={demoSchema} />
    {/* your videos */}
    {/* v01: «مامان» — lyrics typed as code, vertical reel */}
    <Composition id="Maman" component={Maman} width={1080} height={1920} fps={30}
      durationInFrames={Math.round((SONG_END - SONG_START) * 30)} defaultProps={mamanSchema} />
    {/* v02: «عاشقتم» — same style */}
    <Composition id="Asheghetam" component={Asheghetam} width={1080} height={1920} fps={30}
      durationInFrames={Math.round((T2.SONG_END - T2.SONG_START) * 30)} defaultProps={asheghetamSchema} />
  </>
);
