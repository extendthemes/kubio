import { types } from '../../../types';
import _ from 'lodash';
// the local copy, not `@kubio/utils`: style-manager runs in the styles worker too ( see utils/assets.js )
import { defaultAssetURL } from '../../../utils/assets';

const defaultValue = _.merge( {}, types.props.background.slideshow.default, {
	slides: [
		{
			id: 1,
			url: defaultAssetURL( 'background-image-1.jpg' ),
		},
		{
			id: 2,
			url: defaultAssetURL( 'background-image-2.jpg' ),
		},
		{
			id: 3,
			url: defaultAssetURL( 'background-image-3.jpg' ),
		},
	],
} );
export { defaultValue };
