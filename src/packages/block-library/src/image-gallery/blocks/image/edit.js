import { ImageGalleryItem } from './component';

import { withPropsChecker } from '@kubio/core';

function ImageGalleryItemEdit( props ) {
	return (
		<>
			<ImageGalleryItem { ...props } />
		</>
	);
}

export default withPropsChecker( ImageGalleryItemEdit );
