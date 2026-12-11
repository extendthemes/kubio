import { getNamesOfBlocks } from '@kubio/block-library';
import { STORE_KEY } from '@kubio/constants';
import { KubioAI } from '@kubio/icons';
import { ToolbarButton } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { get } from 'lodash';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { getImageAspectRatio } from './image-utils';

const { MULTIPLE_IMAGES, IMAGE, POST_FEATURED_IMAGE } = getNamesOfBlocks();
const supportedBlocks = [ MULTIPLE_IMAGES, IMAGE, POST_FEATURED_IMAGE ];

// the AI image generator's button: the PRO build's
let AIToolbarButton = () => null;


const withToolbarControls = createHigherOrderComponent(
	( OtherExtras ) => ( props ) => {
		const { dataHelper } = props;
		const { blockName } = dataHelper;

		const isAIEnabled = useSelect( ( select ) => {
			return select( STORE_KEY ).isAICapabilityEnabled();
		}, [] );

		if ( ! isAIEnabled || ! supportedBlocks.includes( blockName ) ) {
			return <OtherExtras { ...props } />;
		}

		return (
			<>
				<AIToolbarButton { ...props } />
				<OtherExtras { ...props } />
			</>
		);
	},
	'withKubioAIToolbarControls'
);

addFilter(
	'kubio.ExtraToolbarControl',
	'kubio/ai/with-toolbar-controls',
	withToolbarControls
);
