import _ from 'lodash';
import { types } from '../../../types';
import { defaultAssetURL } from '../../../utils/assets';

const defaultValue = _.merge( {}, types.props.background.video.default, {
	internal: {
		url: defaultAssetURL( 'demo-video.mp4' ),
		mime: 'video/mp4',
	},
	poster: {
		url: defaultAssetURL( 'demo-video-cover.webp' ),
	},
} );
export { defaultValue };
