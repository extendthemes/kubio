import IframeHandler from './iframe-handler';
import NativeHandler from './native-handler';
import YouTubeHandler from './youtube-handler';

const Handlers = {
	native: NativeHandler,
	youtube: YouTubeHandler,
	kubioPreviewIframe: IframeHandler,
};

export default Handlers;
