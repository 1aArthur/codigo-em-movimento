import { root } from '@lynx-js/react';
import './signal.css';

// A decorative, finite signal: this module receives no learner data.
root.render(
  <view className="field">
    <view className="trace one" />
    <view className="trace two" />
    <view className="trace three" />
  </view>,
);
