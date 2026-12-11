import { EMPTY_OBJECT } from '@kubio/constants';
import { WithDataPathTypes } from '@kubio/core';
import { useMemo } from '@wordpress/element';
import { paintBucketIcon } from '@kubio/icons';
import { __ } from '@wordpress/i18n';
import { get } from 'lodash';
import { BackgroundControlWithPath } from '../../style-controls';
import { SeparatorHorizontalLine } from '../../components';
import { ToolbarLinkedNotice } from '../toolbar-linked-notice';
import { ToolbarPopover } from '../toolbar-popover';

const Background = ( {
	dataHelper,
	styledElement,
	styledElementName,
	type,
	path,
} ) => {
	const commonOptions = useMemo( () => {
		if ( styledElementName ) {
			return {
				style: styledElementName,
			};
		}

		return EMPTY_OBJECT;
	}, [ styledElementName ] );

	const filters = useMemo( () => {
		return get( styledElement, [ 'supports', 'filters', 'background' ] );
	}, [ styledElement ] );

	return (
		<BackgroundControlWithPath
			type={ type }
			path={ path }
			dataHelper={ dataHelper }
			filters={ filters }
			{ ...commonOptions }
		/>
	);
};

export const ToolbarBackgroundControl = ( {
	dataHelper,
	styledElement,
	styledElementName,
	type = WithDataPathTypes.STYLE,
	path = 'background',
	// more controls under the background ( the glass of a container, the fade of a section )
	children,
	// right under the background, before the controls above ( e.g. a link )
	footer = null,
} ) => {
	return (
		<ToolbarPopover
			label={ __( 'Change Background', 'kubio' ) }
			icon={ paintBucketIcon }
			classNameBase="kubio-toolbar-background-control"
			expectedHeight="250px"
		>
			<Background
				dataHelper={ dataHelper }
				styledElement={ styledElement }
				styledElementName={ styledElementName }
				type={ type }
				path={ path }
			/>
			{ footer }
			{ !! children && (
				<>
					<SeparatorHorizontalLine />
					{ children }
				</>
			) }
			<ToolbarLinkedNotice />
		</ToolbarPopover>
	);
};
