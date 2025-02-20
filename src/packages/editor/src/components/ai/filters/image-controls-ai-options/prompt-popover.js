import { Button } from '@wordpress/components';
import { useCallback, useRef, useState } from '@wordpress/element';
import { KubioAI } from '@kubio/icons';
import { useIsAISetupComplete } from '../../hooks/use-is-ai-setup-complete';
import { ImageEditor } from './image-editor';
import { ProItem } from '@kubio/pro';
import { AI_IN_PRO } from '@kubio/utils';

const PromptPopover = ( {
	initialImage,
	onChange,
	isSmallButton = false,
	initialPrompt,
} ) => {
	const anchor = useRef();
	const [ isPopoverVisible, setIsPopoverVisible ] = useState( '' );
	const [ aiSetupModal, aiCheckSetup ] = useIsAISetupComplete();

	const onAIButtonClicked = useCallback( () => {
		aiCheckSetup( () => {
			setIsPopoverVisible( ( value ) => ! value );
		} );
	}, [ aiCheckSetup ] );

	return (
		<>
			{ aiSetupModal }
			<ProItem
				isProItem={ AI_IN_PRO }
				tag={ Button }
				ref={ anchor }
				isSmall={ isSmallButton }
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-button"
				onClick={ onAIButtonClicked }
				icon={ KubioAI }
				urlArgs={ {
					source: 'AI',
					content: 'ai-image',
				} }
			/>
			{ isPopoverVisible && (
				<ImageEditor
					className="kubio-options-popover"
					anchor={ anchor.current }
					onClose={ () => setIsPopoverVisible( false ) }
					onSelectImage={ onChange }
					initialImage={ initialImage }
					initialPrompt={ initialPrompt }
				/>
			) }
		</>
	);
};

export { PromptPopover };
