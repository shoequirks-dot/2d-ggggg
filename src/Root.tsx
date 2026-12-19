import React from 'react';
import { Composition } from 'remotion';
import timeline from './timeline.json';
import { Short } from './Short';

export const Root: React.FC = () => (
  <Composition
    id="FinalShort"
    component={Short}
    durationInFrames={timeline.total_frames}
    fps={timeline.fps}
    width={timeline.width}
    height={timeline.height}
  />
);
