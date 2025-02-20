import { __ } from '@wordpress/i18n';
import { RangeWithPath } from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';

const AfterTextProperties = () => {
	return (
		<div className="excerpt-length-wrapper">
			<RangeWithPath
				label={ __( 'Excerpt length', 'kubio' ) }
				max={ 100 }
				min={ 10 }
				path={ 'wordCount' }
				type={ WithDataPathTypes.ATTRIBUTE }
			/>
		</div>
	);
};

export default AfterTextProperties;
