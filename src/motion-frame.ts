import '@lynx-js/web-core/client';
import './motion-frame.css';

const view = document.createElement('lynx-view');
view.setAttribute('url', new URL('/motion/main.web.bundle', location.href).href);
document.body.append(view);
