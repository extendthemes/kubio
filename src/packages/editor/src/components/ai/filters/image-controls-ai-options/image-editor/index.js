import { doAction } from '@wordpress/hooks';
import { ImageEditorContext } from './context';
import { useImageEditorData } from './hooks';
import { ImageEditorUI } from './ui';
import { select } from '@wordpress/data';
import { STORE_KEY } from '@kubio/constants';
import { noop } from 'lodash';

const ImageEditor = ( {
	onClose,
	onSelectImage,
	initialImage,
	initialPrompt,
} ) => {
	const context = useImageEditorData(
		initialImage,
		initialPrompt,
		onSelectImage,
		onClose
	);
	const { getAIInfo = noop } = select( STORE_KEY ) || {};
	const { remainingCredits = 0 } = getAIInfo() || {};
	const hasEnoughCredits = remainingCredits > 0;

	if ( ! hasEnoughCredits ) {
		doAction( 'kubio.ai.zero_credits' );
	}
	return (
		<ImageEditorContext.Provider value={ context }>
			{ hasEnoughCredits && <ImageEditorUI /> }
		</ImageEditorContext.Provider>
	);
};

export { ImageEditor };
