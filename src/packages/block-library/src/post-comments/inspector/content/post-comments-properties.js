import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { InputControlWithPath } from '@kubio/controls';
import { WithDataPathTypes, withComputedData } from '@kubio/core';
import { ElementsEnum } from '../../elements';
const Component_ = ( { computed } ) => {
	return (
		<>
			<PanelBody title={ __( 'Post comments properties', 'kubio' ) }>
				<InputControlWithPath
					label={ __( 'No comments title', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="noCommentsTitle"
				/>
				<InputControlWithPath
					label={ __( 'One comment title', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="oneCommentTitle"
				/>
				<InputControlWithPath
					label={ __( 'Multiple comments title', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="multipleComments"
				/>
				<InputControlWithPath
					label={ __( 'Disable comments message', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="commentsDisabled"
				/>
			</PanelBody>
		</>
	);
};

const useComputed = ( dataHelper ) => {};

const Component = withComputedData( useComputed )( Component_ );
export default Component;
