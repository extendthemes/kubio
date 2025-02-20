import { Button, Spinner } from '@wordpress/components';

export const UIButtonWithLoading = ( {
	label,
	onClick,
	isBusy,
	disabled,
	loadingMessage,
	infoMessage,
	variant = 'primary',
} ) => {
	return (
		<>
			<Button
				className="kubio-popover-options-button__options-item kubio-popover-options-icon kubio-ai-img-sidebar-button"
				onClick={ onClick }
				isBusy={ isBusy }
				disabled={ disabled }
				variant={ variant }
				__experimentalIsFocusable
			>
				{ /* {isBusy && <Spinner />}  */ }
				{ label }
			</Button>
			{ loadingMessage && isBusy && (
				<p className="kubio-ai-info kubio-ai-info-loading">
					{ loadingMessage }
				</p>
			) }
			{ infoMessage && ! isBusy && (
				<p className="kubio-ai-info">{ infoMessage }</p>
			) }
		</>
	);
};
